import { useEffect, useRef, useState } from 'react';
import {
  X,
  Upload,
  CloudDownload,
  Trash2,
  RotateCcw,
  Check,
  Film,
} from 'lucide-react';
import type { CategoryId, VideoItem } from '../types/studio';
import { CATEGORIES } from '../data/catalog';
import { parseCloudMediaId } from '../lib/vaultStorage';

interface StudioVaultDrawerProps {
  open: boolean;
  videos: VideoItem[];
  onClose: () => void;
  onUploadFile: (file: File, title: string, category: CategoryId) => Promise<void>;
  onAddCloudVideo: (cloudId: string, title: string, category: CategoryId, aspect: 'landscape' | 'portrait') => void;
  onRecategorize: (videoId: string, category: CategoryId) => void;
  onRemoveCustom: (videoId: string) => void;
  onResetLibrary: () => void;
}

export function StudioVaultDrawer({
  open,
  videos,
  onClose,
  onUploadFile,
  onAddCloudVideo,
  onRecategorize,
  onRemoveCustom,
  onResetLibrary,
}: StudioVaultDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<'upload' | 'sync' | 'manage'>('upload');

  // Upload state
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState<CategoryId>('commercials');
  const [uploading, setUploading] = useState(false);

  // Cloud sync state
  const [cloudInput, setCloudInput] = useState('');
  const [cloudTitle, setCloudTitle] = useState('');
  const [cloudCategory, setCloudCategory] = useState<CategoryId>('commercials');
  const [cloudAspect, setCloudAspect] = useState<'landscape' | 'portrait'>('landscape');

  // Status banner
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const flash = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      flash('err', 'Please choose an MP4, MOV, or WebM video file.');
      return;
    }
    setUploading(true);
    try {
      const cleanName =
        uploadTitle.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      await onUploadFile(file, cleanName, uploadCategory);
      setUploadTitle('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      flash('ok', `Added "${cleanName}" to your library.`);
    } catch {
      flash('err', 'Could not read that video file.');
    } finally {
      setUploading(false);
    }
  };

  const handleCloudSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseCloudMediaId(cloudInput);
    if (!id) {
      flash('err', 'Paste a valid Google Drive file share link or file ID.');
      return;
    }
    const cleanTitle = cloudTitle.trim() || 'Synced Studio Reel';
    onAddCloudVideo(id, cleanTitle, cloudCategory, cloudAspect);
    setCloudInput('');
    setCloudTitle('');
    flash('ok', `Synced "${cleanTitle}" into the screening room.`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Vault media manager"
      className="fixed inset-0 z-[95] flex justify-end bg-black/70 backdrop-blur-sm"
    >
      <button
        type="button"
        aria-label="Close Studio Vault"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <aside className="relative flex h-full w-full max-w-[460px] flex-col border-l border-white/[0.1] bg-[#0A0D14] shadow-[-24px_0_80px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Studio Vault</h2>
            <p className="text-[12.5px] text-slate-400">
              Upload new films, sync cloud reels, or recategorize anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vault drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 transition-colors hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex gap-1 border-b border-white/[0.08] px-6 pt-3">
          {(
            [
              { id: 'upload', label: 'Upload' },
              { id: 'sync', label: 'Drive Sync' },
              { id: 'manage', label: `Manage (${videos.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`border-b-2 px-3 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Inline feedback */}
        {feedback && (
          <div
            className={`mx-6 mt-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[13px] ${
              feedback.type === 'ok'
                ? 'border-blue-400/35 bg-[#3B82F6]/15 text-blue-100'
                : 'border-red-400/35 bg-red-500/15 text-red-100'
            }`}
          >
            {feedback.type === 'ok' && <Check className="h-4 w-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'upload' && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="vault-upload-title"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Video title (optional)
                </label>
                <input
                  id="vault-upload-title"
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Luxury Watch Launch Spot"
                  className="w-full rounded-lg border border-white/12 bg-[#0D1017] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="vault-upload-category"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Category
                </label>
                <select
                  id="vault-upload-category"
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as CategoryId)}
                  className="w-full rounded-lg border border-white/12 bg-[#0D1017] px-3.5 py-2.5 text-[14px] text-white focus:border-[#3B82F6] focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.num}. {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-dashed border-white/18 bg-[#0D1017] p-6 text-center">
                <Upload className="mx-auto h-7 w-7 text-blue-400" />
                <p className="mt-3 text-[14px] font-medium text-white">
                  Upload from your computer or phone
                </p>
                <p className="mt-1 text-[12.5px] text-slate-400">
                  Saved locally in your browser with automatic poster frame capture.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  onChange={handleFileSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#3B82F6] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60"
                >
                  {uploading ? 'Processing video…' : 'Choose Video File'}
                </button>
              </div>
            </div>
          )}

          {tab === 'sync' && (
            <form onSubmit={handleCloudSubmit} className="space-y-4">
              <p className="text-[13px] leading-relaxed text-slate-400">
                Paste any public Google Drive video share link or file ID to add it directly
                into your protected screening room.
              </p>

              <div>
                <label
                  htmlFor="vault-cloud-link"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Video share link or file ID
                </label>
                <input
                  id="vault-cloud-link"
                  type="text"
                  required
                  value={cloudInput}
                  onChange={(e) => setCloudInput(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view"
                  className="w-full rounded-lg border border-white/12 bg-[#0D1017] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="vault-cloud-title"
                  className="mb-1.5 block text-[13px] font-medium text-slate-300"
                >
                  Display title
                </label>
                <input
                  id="vault-cloud-title"
                  type="text"
                  value={cloudTitle}
                  onChange={(e) => setCloudTitle(e.target.value)}
                  placeholder="e.g. Summer Beverage Commercial"
                  className="w-full rounded-lg border border-white/12 bg-[#0D1017] px-3.5 py-2.5 text-[14px] text-white placeholder-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="vault-cloud-cat"
                    className="mb-1.5 block text-[13px] font-medium text-slate-300"
                  >
                    Category
                  </label>
                  <select
                    id="vault-cloud-cat"
                    value={cloudCategory}
                    onChange={(e) => setCloudCategory(e.target.value as CategoryId)}
                    className="w-full rounded-lg border border-white/12 bg-[#0D1017] px-3 py-2.5 text-[13px] text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.num}. {c.shortTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="vault-cloud-aspect"
                    className="mb-1.5 block text-[13px] font-medium text-slate-300"
                  >
                    Orientation
                  </label>
                  <select
                    id="vault-cloud-aspect"
                    value={cloudAspect}
                    onChange={(e) => setCloudAspect(e.target.value as 'landscape' | 'portrait')}
                    className="w-full rounded-lg border border-white/12 bg-[#0D1017] px-3 py-2.5 text-[13px] text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    <option value="landscape">Landscape 16:9</option>
                    <option value="portrait">Vertical 9:16</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#2563EB]"
              >
                <CloudDownload className="h-4 w-4" />
                Add to Screening Room
              </button>
            </form>
          )}

          {tab === 'manage' && (
            <div className="space-y-3">
              {videos.map((v) => {
                const isCustom = v.id.startsWith('custom-');
                return (
                  <div
                    key={v.id}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0D1017] p-3"
                  >
                    <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md bg-black">
                      <img
                        src={v.posterSrc}
                        alt={v.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-white">{v.title}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <select
                          aria-label={`Category for ${v.title}`}
                          value={v.category}
                          onChange={(e) => onRecategorize(v.id, e.target.value as CategoryId)}
                          className="w-full rounded-md border border-white/10 bg-[#06070B] px-2 py-1 text-[12px] text-slate-300 focus:border-[#3B82F6] focus:outline-none"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.num}. {c.shortTitle}
                            </option>
                          ))}
                        </select>
                        {isCustom && (
                          <button
                            type="button"
                            aria-label={`Remove ${v.title}`}
                            onClick={() => onRemoveCustom(v.id)}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-red-400/25 bg-red-500/10 text-red-300 transition-colors hover:bg-red-500/25"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  onResetLibrary();
                  flash('ok', 'Library reset to default studio catalog.');
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-4 py-2.5 text-[13px] font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to Default 22 Films
              </button>
            </div>
          )}
        </div>

        {/* Footer note */}
        <div className="flex items-center gap-2 border-t border-white/[0.08] px-6 py-3.5 text-[12px] text-slate-500">
          <Film className="h-3.5 w-3.5 shrink-0" />
          <span>Changes apply immediately in this browser session.</span>
        </div>
      </aside>
    </div>
  );
}
