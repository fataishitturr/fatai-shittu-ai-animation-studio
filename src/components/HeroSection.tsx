import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, Volume2, VolumeX } from 'lucide-react';
import type { VideoItem } from '../types/studio';
import { PROOF_METRICS, STUDIO_INFO } from '../data/catalog';
import { StudioLogo } from './StudioLogo';

interface HeroSectionProps {
  featuredVideo: VideoItem;
  totalVideos: number;
  onPlayVideo: (video: VideoItem) => void;
  onOrderClick: () => void;
}

export function HeroSection({
  featuredVideo,
  totalVideos,
  onPlayVideo,
  onOrderClick,
}: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !featuredVideo.videoSrc) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.play().then(() => setIsPlaying(true)).catch(() => {});
          } else {
            el.pause();
            setIsPlaying(false);
          }
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [featuredVideo.videoSrc]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    setMuted(next);
    if (!next) {
      el.play().catch(() => {});
    }
  };

  return (
    <section
      id="top"
      className="relative z-10 mx-auto max-w-[1320px] px-5 pt-28 pb-16 sm:px-8 lg:pt-36 lg:pb-24"
    >
      {/* Split-column Hero */}
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Prominent animated emblem + headline + value prop + CTAs */}
        <div className="flex flex-col justify-center lg:col-span-6">
          {/* Visible animated studio emblem lockup */}
          <div className="mb-8 flex items-center gap-5">
            <StudioLogo size="hero" />
            <div className="flex flex-col gap-1">
              <span className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                {STUDIO_INFO.brandName}
              </span>
              <span className="font-editorial text-lg italic text-blue-200/90 sm:text-xl">
                {STUDIO_INFO.motto}
              </span>
              <span className="text-[13px] text-slate-400">
                Directed by {STUDIO_INFO.owner} · Worldwide Delivery
              </span>
            </div>
          </div>

          <h1
            className="font-display headline-shimmer text-[clamp(2.35rem,4.4vw,3.95rem)] font-bold leading-[1.06] tracking-[-0.03em]"
            style={{ textWrap: 'balance' }}
          >
            Scroll-Stopping AI Videos That Sell Your Brand.
          </h1>

          <p className="mt-5 max-w-[54ch] text-[16px] leading-[1.68] text-slate-300/95 sm:text-[17px]">
            High-converting product commercials, crisp explainers, 3D animated shorts,
            and cinematic story films—crafted end-to-end with studio sound design and
            delivered ready to launch across web and paid social.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onPlayVideo(featuredVideo)}
              className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-lg bg-[#3B82F6] px-6 py-3 text-[15px] font-semibold text-white whitespace-nowrap shadow-[0_0_32px_rgba(59,130,246,0.42)] transition-all duration-200 hover:bg-[#2563EB] hover:shadow-[0_0_42px_rgba(59,130,246,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Play className="h-4 w-4 fill-current transition-transform duration-200 group-hover:scale-110" />
              Watch Sample Reel
            </button>

            <button
              type="button"
              onClick={onOrderClick}
              className="group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0D1017]/90 px-6 py-3 text-[15px] font-medium text-slate-100 whitespace-nowrap transition-all duration-200 hover:border-blue-400/60 hover:bg-[#121722] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Order Your Video
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Right column: Featured hero auto-playing muted inline reel */}
        <div className="flex flex-col lg:col-span-6">
          <div
            role="button"
            tabIndex={0}
            aria-label={`Play ${featuredVideo.title} in fullscreen screening player`}
            onClick={() => onPlayVideo(featuredVideo)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPlayVideo(featuredVideo);
              }
            }}
            onContextMenu={(e) => e.preventDefault()}
            className="group relative flex h-full min-h-[300px] cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0D1017] shadow-[0_24px_80px_rgba(0,0,0,0.65)] transition-all duration-300 hover:border-blue-400/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] sm:min-h-[390px]"
          >
            {/* Video stage */}
            <div className="relative h-full w-full flex-1 overflow-hidden">
              {featuredVideo.videoSrc ? (
                <video
                  ref={videoRef}
                  src={featuredVideo.videoSrc}
                  poster={featuredVideo.posterSrc}
                  muted={muted}
                  loop
                  playsInline
                  preload="auto"
                  controlsList="nodownload noplaybackrate"
                  disablePictureInPicture
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <img
                  src={featuredVideo.posterSrc}
                  alt={featuredVideo.title}
                  referrerPolicy="no-referrer"
                  className="ken-burns h-full w-full object-cover"
                />
              )}

              {/* Measured scrim for crisp WCAG legibility */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070B]/92 via-[#06070B]/20 to-[#06070B]/25"
              />

              {/* Subtle center rippling play trigger */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="play-ripple relative flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-[#06070B]/65 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-blue-400/70 group-hover:bg-[#3B82F6]/85 sm:h-[72px] sm:w-[72px]">
                  <Play className="ml-0.5 h-6 w-6 fill-current sm:h-7 sm:w-7" />
                </div>
              </div>

              {/* Audio toggle button (stops propagation so user can unmute inline) */}
              {featuredVideo.videoSrc && (
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute featured reel preview' : 'Mute featured reel preview'}
                  className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#06070B]/70 text-slate-100 backdrop-blur-md transition-colors hover:border-blue-400/60 hover:bg-[#0D1017] hover:text-white"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              )}

              {/* Quiet unboxed footer overlay inside stage */}
              <div className="absolute right-0 bottom-0 left-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-blue-300/95">
                    Featured Sample · {featuredVideo.formatLabel}
                  </p>
                  <h2 className="mt-1 truncate font-display text-lg font-semibold text-white sm:text-xl">
                    {featuredVideo.title}
                  </h2>
                </div>
                <span className="font-timecode shrink-0 text-[13px] text-slate-200/90">
                  {isPlaying ? '▶ ' : ''}
                  {featuredVideo.duration}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width Proof Strip below Hero Split */}
      <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-white/[0.08] py-7 lg:mt-16 lg:grid-cols-4">
        {PROOF_METRICS.map((metric, idx) => (
          <div
            key={metric.label}
            className="flex flex-col gap-1 lg:border-r lg:border-white/[0.08] lg:last:border-r-0 lg:pr-6"
          >
            <span className="font-display text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl">
              {idx === 0 ? totalVideos : metric.value}
            </span>
            <span className="text-[13px] text-slate-400">{metric.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
