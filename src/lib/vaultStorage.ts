import type { CategoryId, VideoItem } from '../types/studio';

const OVERRIDES_KEY = 'ai_animation_studio_overrides_v1';
const CUSTOM_ITEMS_KEY = 'ai_animation_studio_custom_v1';
const IDB_NAME = 'ai_animation_studio_vault';
const IDB_STORE = 'uploaded_blobs';

export interface VideoOverride {
  category?: CategoryId;
  title?: string;
}

export type OverrideMap = Record<string, VideoOverride>;

export interface StoredCustomVideo {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: CategoryId;
  duration: string;
  aspect: 'landscape' | 'portrait';
  formatLabel: string;
  sourceType: 'cloud' | 'upload';
  cloudId?: string;
  posterSrc: string;
  useCase: string;
  deliverable: string;
  orderIndex: number;
  hasBlob?: boolean;
}

export function loadOverrides(): OverrideMap {
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as OverrideMap) : {};
  } catch {
    return {};
  }
}

export function saveOverrides(overrides: OverrideMap): void {
  try {
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // ignore storage quota errors
  }
}

export function loadCustomVideosMeta(): StoredCustomVideo[] {
  try {
    const raw = localStorage.getItem(CUSTOM_ITEMS_KEY);
    return raw ? (JSON.parse(raw) as StoredCustomVideo[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomVideosMeta(items: StoredCustomVideo[]): void {
  try {
    localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

function openVaultDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveVideoBlob(id: string, blob: Blob): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getVideoBlob(id: string): Promise<Blob | null> {
  const db = await openVaultDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteVideoBlob(id: string): Promise<void> {
  const db = await openVaultDB();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function clearAllVaultStorage(): void {
  try {
    localStorage.removeItem(OVERRIDES_KEY);
    localStorage.removeItem(CUSTOM_ITEMS_KEY);
  } catch {
    // ignore
  }
}

export function parseCloudMediaId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  // Match standard share URLs like /file/d/{id}/ or ?id={id}
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{20,})/);
  if (fileMatch) return fileMatch[1];
  const idParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if (idParam) return idParam[1];
  if (/^[a-zA-Z0-9_-]{20,48}$/.test(trimmed)) return trimmed;
  return null;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:30';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export async function extractVideoPosterAndDuration(
  file: File
): Promise<{ posterDataUrl: string; duration: string; aspect: 'landscape' | 'portrait' }> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
    };

    const fallback = () => {
      cleanup();
      resolve({
        posterDataUrl: '/posters/wireless-earbuds.jpg',
        duration: '0:30',
        aspect: 'landscape',
      });
    };

    const timeout = window.setTimeout(fallback, 5000);

    video.onloadedmetadata = () => {
      const targetTime = Math.min(1.2, Math.max(0.1, (video.duration || 2) * 0.2));
      video.currentTime = targetTime;
    };

    video.onseeked = () => {
      window.clearTimeout(timeout);
      try {
        const w = video.videoWidth || 1280;
        const h = video.videoHeight || 720;
        const maxW = 640;
        const scale = Math.min(1, maxW / w);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const posterDataUrl = canvas.toDataURL('image/jpeg', 0.78);
        const duration = formatDuration(video.duration);
        const aspect: 'landscape' | 'portrait' = h > w ? 'portrait' : 'landscape';
        cleanup();
        resolve({ posterDataUrl, duration, aspect });
      } catch {
        fallback();
      }
    };

    video.onerror = () => {
      window.clearTimeout(timeout);
      fallback();
    };
  });
}

export function applyOverrides(items: VideoItem[], overrides: OverrideMap): VideoItem[] {
  return items.map((item) => {
    const ov = overrides[item.id];
    if (!ov) return item;
    return {
      ...item,
      category: ov.category ?? item.category,
      title: ov.title ?? item.title,
    };
  });
}
