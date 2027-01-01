import { useEffect, useRef, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';
import type { VideoItem } from '../types/studio';
import { CATEGORIES, STUDIO_INFO } from '../data/catalog';
import { formatDuration } from '../lib/vaultStorage';

interface ProtectedPlayerModalProps {
  video: VideoItem | null;
  playlist: VideoItem[];
  onClose: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onOrderSimilar: (video: VideoItem) => void;
}

export function ProtectedPlayerModal({
  video,
  playlist,
  onClose,
  onSelectVideo,
  onOrderSimilar,
}: ProtectedPlayerModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shieldMessage, setShieldMessage] = useState(false);

  // Lock body scroll & block save/print/source shortcuts while modal is open
  useEffect(() => {
    if (!video) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const showNotice = () => {
      setShieldMessage(true);
      window.setTimeout(() => setShieldMessage(false), 2200);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      const key = e.key.toLowerCase();
      if (
        (e.ctrlKey || e.metaKey) &&
        (key === 's' || key === 'p' || key === 'u')
      ) {
        e.preventDefault();
        showNotice();
        return;
      }
      if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key))) {
        e.preventDefault();
        showNotice();
        return;
      }
      if (video.sourceType !== 'cloud' && videoRef.current) {
        if (e.key === ' ') {
          e.preventDefault();
          if (videoRef.current.paused) {
            videoRef.current.play().catch(() => {});
          } else {
            videoRef.current.pause();
          }
        } else if (e.key === 'm') {
          videoRef.current.muted = !videoRef.current.muted;
          setMuted(videoRef.current.muted);
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [video, onClose]);

  useEffect(() => {
    if (!video) return;
    setCurrentTime(0);
    setDuration(0);
    setPlaying(true);
    setMuted(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => setPlaying(false));
    }
  }, [video?.id]);

  if (!video) return null;

  const idx = playlist.findIndex((v) => v.id === video.id);
  const prevVideo = idx > 0 ? playlist[idx - 1] : playlist[playlist.length - 1];
  const nextVideo = idx >= 0 && idx < playlist.length - 1 ? playlist[idx + 1] : playlist[0];
  const category = CATEGORIES.find((c) => c.id === video.category);
  const isLocal = Boolean(video.videoSrc);
  const embedSrc =
    !isLocal && video.cloudId
      ? `https://drive.google.com/file/d/${video.cloudId}/preview`
      : null;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = videoRef.current;
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (el) el.currentTime = val;
  };

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      stageRef.current.requestFullscreen?.().catch(() => {});
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${video.title} protected screening player`}
      onContextMenu={(e) => {
        e.preventDefault();
        setShieldMessage(true);
        window.setTimeout(() => setShieldMessage(false), 2200);
      }}
      onDragStart={(e) => e.preventDefault()}
      className="protected-stage fixed inset-0 z-[100] flex items-center justify-center bg-[#030407]/95 p-3 backdrop-blur-2xl sm:p-6"
    >
      {/* Backdrop click to close */}
      <button
        type="button"
        aria-label="Close screening modal"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative z-10 flex max-h-[94vh] w-full max-w-[1140px] flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0A0D14] shadow-[0_32px_120px_rgba(0,0,0,0.85)]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[12px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span className="truncate">
                Protected Screening Room · {category?.title || 'Studio Reel'}
              </span>
            </div>
            <h2 className="mt-0.5 truncate font-display text-base font-semibold text-white sm:text-lg">
              {video.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onOrderSimilar(video)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-[13px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
            >
              Order Similar Film
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Close player"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Video Stage */}
        <div
          ref={stageRef}
          className={`relative flex w-full items-center justify-center overflow-hidden bg-black ${
            video.aspect === 'portrait'
              ? 'aspect-[9/16] max-h-[68vh] sm:aspect-video sm:max-h-[66vh]'
              : 'aspect-video max-h-[66vh]'
          }`}
        >
          {isLocal ? (
            <>
              <video
                ref={videoRef}
                src={video.videoSrc}
                poster={video.posterSrc}
                playsInline
                autoPlay
                controlsList="nodownload noplaybackrate"
                disablePictureInPicture
                draggable={false}
                onClick={togglePlay}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                className="h-full w-full cursor-pointer object-contain"
              />

              {/* Custom protected playback controls (zero download buttons) */}
              <div className="absolute right-0 bottom-0 left-0 z-20 flex flex-col gap-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pt-8 pb-3.5 sm:px-6">
                <input
                  type="range"
                  aria-label="Seek video timeline"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={Math.min(currentTime, duration || 100)}
                  onChange={handleSeek}
                  className="studio-range w-full"
                />

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={playing ? 'Pause' : 'Play'}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#3B82F6]"
                    >
                      {playing ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={muted ? 'Unmute' : 'Mute'}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                    >
                      {muted ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>

                    <span className="font-timecode text-[12px] text-slate-300">
                      {formatDuration(currentTime)} / {formatDuration(duration) || video.duration}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleFullscreen}
                    aria-label="Toggle fullscreen"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          ) : embedSrc ? (
            <>
              <iframe
                src={embedSrc}
                title={video.title}
                allow="autoplay; fullscreen"
                allowFullScreen
                sandbox="allow-scripts allow-same-origin allow-presentation"
                className="h-full w-full border-0"
              />
              {/* Corner shield strictly blocking top-right pop-out / open-in-new-tab icon */}
              <div
                aria-hidden="true"
                onContextMenu={(e) => e.preventDefault()}
                onClick={(e) => e.stopPropagation()}
                className="absolute top-0 right-0 z-30 flex h-[64px] w-[78px] items-center justify-center bg-[#0A0D14]/92 backdrop-blur-sm"
                title="Protected studio stream"
              >
                <ShieldCheck className="h-4 w-4 text-blue-400/75" />
              </div>
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center p-8 text-center text-slate-300">
              Preview unavailable for this item.
            </div>
          )}

          {/* Gently drifting copyright watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
          >
            <div className="watermark-drift inline-block select-none px-3 py-1 font-display text-[12px] font-medium tracking-wide text-white/35 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:text-[13px]">
              © {STUDIO_INFO.owner} · {STUDIO_INFO.brandName}
            </div>
          </div>

          {/* Protection notice toast when right-click / save shortcut is intercepted */}
          {shieldMessage && (
            <div className="pointer-events-none absolute top-4 left-1/2 z-40 -translate-x-1/2 rounded-lg border border-blue-400/40 bg-[#06070B]/92 px-4 py-2 text-[12.5px] font-medium text-blue-100 shadow-lg backdrop-blur-md">
              Protected preview · Downloads are disabled
            </div>
          )}
        </div>

        {/* Footer info & Prev/Next reel navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] text-slate-300">{video.subtitle}</p>
            <p className="mt-1 text-[12.5px] text-slate-500">
              {video.useCase} · {video.deliverable}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectVideo(prevVideo)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-[13px] font-medium text-slate-200 transition-colors hover:border-blue-400/50 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <span className="font-timecode px-2 text-[12px] text-slate-400">
              {String(idx + 1).padStart(2, '0')} / {String(playlist.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => onSelectVideo(nextVideo)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-[13px] font-medium text-slate-200 transition-colors hover:border-blue-400/50 hover:text-white"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
