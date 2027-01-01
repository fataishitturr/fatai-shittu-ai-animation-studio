import { useEffect, useMemo, useState } from 'react';
import { INITIAL_VIDEOS } from './data/catalog';
import type { CategoryId, ProjectBriefDraft, VideoItem } from './types/studio';
import {
  applyOverrides,
  clearAllVaultStorage,
  deleteVideoBlob,
  extractVideoPosterAndDuration,
  getVideoBlob,
  loadCustomVideosMeta,
  loadOverrides,
  saveCustomVideosMeta,
  saveOverrides,
  saveVideoBlob,
  type OverrideMap,
  type StoredCustomVideo,
} from './lib/vaultStorage';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeDivider } from './components/MarqueeDivider';
import { ScreeningRoom } from './components/ScreeningRoom';
import { ServicesSection } from './components/ServicesSection';
import { ProcessSection } from './components/ProcessSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProtectedPlayerModal } from './components/ProtectedPlayerModal';
import { StudioVaultDrawer } from './components/StudioVaultDrawer';

export default function App() {
  const [overrides, setOverrides] = useState<OverrideMap>(() => loadOverrides());
  const [customVideos, setCustomVideos] = useState<VideoItem[]>([]);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [briefDraft, setBriefDraft] = useState<ProjectBriefDraft | null>(null);

  // Hydrate persisted custom videos (metadata from localStorage, uploaded blobs from IndexedDB)
  useEffect(() => {
    let active = true;
    const objectUrls: string[] = [];

    (async () => {
      const metas = loadCustomVideosMeta();
      const hydrated: VideoItem[] = [];
      for (const meta of metas) {
        let videoSrc: string | undefined;
        if (meta.sourceType === 'upload' && meta.hasBlob) {
          const blob = await getVideoBlob(meta.id);
          if (blob) {
            videoSrc = URL.createObjectURL(blob);
            objectUrls.push(videoSrc);
          } else {
            continue;
          }
        }
        hydrated.push({
          ...meta,
          videoSrc,
        });
      }
      if (active) setCustomVideos(hydrated);
    })();

    return () => {
      active = false;
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  // Scroll reveal observer for staggered entrances
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = document.querySelectorAll('.reveal');
    if (prefersReduced) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [customVideos.length]);

  const allVideos = useMemo(() => {
    const combined = [...INITIAL_VIDEOS, ...customVideos];
    return applyOverrides(combined, overrides);
  }, [customVideos, overrides]);

  const featuredVideo = useMemo(
    () => allVideos.find((v) => v.featured) || allVideos[0],
    [allVideos]
  );

  const scrollToContact = (draft?: ProjectBriefDraft) => {
    if (draft) setBriefDraft({ ...draft });
    setActiveVideo(null);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleUploadFile = async (file: File, title: string, category: CategoryId) => {
    const id = `custom-upload-${Date.now()}`;
    const { posterDataUrl, duration, aspect } = await extractVideoPosterAndDuration(file);
    await saveVideoBlob(id, file);
    const objectUrl = URL.createObjectURL(file);

    const meta: StoredCustomVideo = {
      id,
      slug: id,
      title,
      subtitle: 'Custom studio upload ready for private screening.',
      category,
      duration,
      aspect,
      formatLabel: 'Uploaded Master',
      sourceType: 'upload',
      posterSrc: posterDataUrl,
      useCase: 'Custom studio screening',
      deliverable: 'Uploaded preview file',
      orderIndex: INITIAL_VIDEOS.length + customVideos.length + 1,
      hasBlob: true,
    };

    const nextMetas = [...loadCustomVideosMeta(), meta];
    saveCustomVideosMeta(nextMetas);
    setCustomVideos((prev) => [...prev, { ...meta, videoSrc: objectUrl }]);
  };

  const handleAddCloudVideo = (
    cloudId: string,
    title: string,
    category: CategoryId,
    aspect: 'landscape' | 'portrait'
  ) => {
    const id = `custom-cloud-${Date.now()}`;
    const meta: StoredCustomVideo = {
      id,
      slug: id,
      title,
      subtitle: 'Newly synced production wired for protected playback.',
      category,
      duration: '0:45',
      aspect,
      formatLabel: aspect === 'portrait' ? 'Stream Vertical' : 'Stream HD',
      sourceType: 'cloud',
      cloudId,
      posterSrc: `https://drive.google.com/thumbnail?id=${cloudId}&sz=w800`,
      useCase: 'Synced portfolio sample',
      deliverable: 'Protected screening stream',
      orderIndex: INITIAL_VIDEOS.length + customVideos.length + 1,
    };

    const nextMetas = [...loadCustomVideosMeta(), meta];
    saveCustomVideosMeta(nextMetas);
    setCustomVideos((prev) => [...prev, meta]);
  };

  const handleRecategorize = (videoId: string, category: CategoryId) => {
    const next: OverrideMap = {
      ...overrides,
      [videoId]: {
        ...overrides[videoId],
        category,
      },
    };
    setOverrides(next);
    saveOverrides(next);
  };

  const handleRemoveCustom = (videoId: string) => {
    const target = customVideos.find((v) => v.id === videoId);
    if (target?.videoSrc?.startsWith('blob:')) {
      URL.revokeObjectURL(target.videoSrc);
    }
    deleteVideoBlob(videoId).catch(() => {});
    setCustomVideos((prev) => prev.filter((v) => v.id !== videoId));
    const nextMetas = loadCustomVideosMeta().filter((m) => m.id !== videoId);
    saveCustomVideosMeta(nextMetas);
    if (activeVideo?.id === videoId) setActiveVideo(null);
  };

  const handleResetLibrary = () => {
    customVideos.forEach((v) => {
      if (v.videoSrc?.startsWith('blob:')) URL.revokeObjectURL(v.videoSrc);
      deleteVideoBlob(v.id).catch(() => {});
    });
    clearAllVaultStorage();
    setOverrides({});
    setCustomVideos([]);
  };

  return (
    <div className="relative min-h-screen bg-[#06070B] text-[#F4F6FB]">
      <AmbientBackdrop />

      <Navbar onBookClick={() => scrollToContact()} />

      <main className="relative z-10">
        <HeroSection
          featuredVideo={featuredVideo}
          totalVideos={allVideos.length}
          onPlayVideo={setActiveVideo}
          onOrderClick={() => scrollToContact()}
        />

        <MarqueeDivider />

        <ScreeningRoom
          videos={allVideos}
          onPlayVideo={setActiveVideo}
          onOrderVideo={(v) =>
            scrollToContact({ category: v.category, referenceTitle: v.title })
          }
          onOrderCategory={(categoryId) => scrollToContact({ category: categoryId })}
          onOpenVault={() => setVaultOpen(true)}
        />

        <ServicesSection
          onSelectService={(categoryId) => scrollToContact({ category: categoryId })}
        />

        <ProcessSection onStartBrief={() => scrollToContact()} />

        <ContactSection draft={briefDraft} />
      </main>

      <Footer />

      <ProtectedPlayerModal
        video={activeVideo}
        playlist={allVideos}
        onClose={() => setActiveVideo(null)}
        onSelectVideo={setActiveVideo}
        onOrderSimilar={(v) =>
          scrollToContact({ category: v.category, referenceTitle: v.title })
        }
      />

      <StudioVaultDrawer
        open={vaultOpen}
        videos={allVideos}
        onClose={() => setVaultOpen(false)}
        onUploadFile={handleUploadFile}
        onAddCloudVideo={handleAddCloudVideo}
        onRecategorize={handleRecategorize}
        onRemoveCustom={handleRemoveCustom}
        onResetLibrary={handleResetLibrary}
      />
    </div>
  );
}
