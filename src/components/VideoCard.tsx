import { useEffect, useRef, useState } from 'react';
import { Play, ArrowUpRight } from 'lucide-react';
import type { VideoItem } from '../types/studio';

interface VideoCardProps {
  video: VideoItem;
  index: number;
  onPlay: (video: VideoItem) => void;
  onOrder: (video: VideoItem) => void;
}

export function VideoCard({ video, index, onPlay, onOrder }: VideoCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [posterFailed, setPosterFailed] = useState(false);

  // IntersectionObserver auto-plays muted inline local videos and pauses off-screen
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !video.videoSrc) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.play().catch(() => {});
          } else {
            el.pause();
          }
        }
      },
      { threshold: 0.2, rootMargin: '80px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [video.videoSrc]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setSpot({ x: px * 100, y: py * 100, active: true });
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 7,
    });
  };

  const handlePointerLeave = () => {
    setSpot((s) => ({ ...s, active: false }));
    setTilt({ rx: 0, ry: 0 });
  };

  const formattedNum = String(index + 1).padStart(2, '0');
  const isPortrait = video.aspect === 'portrait';

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: spot.active
          ? 'transform 90ms ease-out'
          : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1017] transition-colors duration-200 hover:border-blue-400/40"
    >
      {/* Cursor spotlight sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(59,130,246,0.14), transparent 58%)`,
        }}
      />

      {/* Media Stage */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`Play ${video.title}`}
        onClick={() => onPlay(video)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPlay(video);
          }
        }}
        className="relative aspect-video w-full cursor-pointer overflow-hidden bg-[#06070B] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6]"
      >
        {/* Blurred ambient backdrop for vertical 9:16 videos so nothing crops awkwardly */}
        {isPortrait && !posterFailed && (
          <img
            src={video.posterSrc}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-2xl"
          />
        )}

        {video.videoSrc ? (
          <video
            ref={videoRef}
            src={video.videoSrc}
            poster={video.posterSrc}
            muted
            loop
            playsInline
            preload="metadata"
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            draggable={false}
            className={`relative z-[1] h-full w-full transition-transform duration-700 group-hover:scale-[1.04] ${
              isPortrait ? 'object-contain' : 'object-cover'
            }`}
          />
        ) : !posterFailed ? (
          <img
            src={video.posterSrc}
            alt={video.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setPosterFailed(true)}
            className={`relative z-[1] h-full w-full transition-transform duration-700 group-hover:scale-[1.05] ${
              isPortrait ? 'object-contain' : 'ken-burns object-cover'
            }`}
          />
        ) : (
          <div className="relative z-[1] flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#0D1017] to-[#1E1B4B] p-6 text-center">
            <span className="font-display text-base font-medium text-slate-300">
              {video.title}
            </span>
          </div>
        )}

        {/* Measured scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#06070B]/85 via-transparent to-[#06070B]/20 opacity-90 transition-opacity duration-300 group-hover:opacity-75"
        />

        {/* Rippling play button */}
        <div className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center">
          <div className="play-ripple relative flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#06070B]/70 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-blue-400 group-hover:bg-[#3B82F6]/90">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </div>
        </div>

        {/* Clean unboxed bottom timecode */}
        <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 z-[3] flex items-center justify-between text-[12px] text-slate-200">
          <span className="font-medium text-blue-200/95">
            {isPortrait ? 'Vertical 9:16' : 'Widescreen 16:9'}
          </span>
          <span className="font-timecode">{video.duration}</span>
        </div>
      </div>

      {/* Card editorial body — zero pill badges */}
      <div className="relative z-10 flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-[12px] text-slate-400">
          <span className="font-timecode text-blue-300/90">{formattedNum}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{video.formatLabel}</span>
          {video.flagship && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-blue-300">Instant Play</span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug text-white transition-colors group-hover:text-blue-200">
          {video.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-[13.5px] leading-relaxed text-slate-400">
          {video.subtitle}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
          <button
            type="button"
            onClick={() => onPlay(video)}
            className="text-[13px] font-medium text-slate-200 whitespace-nowrap transition-colors hover:text-white"
          >
            Watch preview
          </button>

          <button
            type="button"
            onClick={() => onOrder(video)}
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[12.5px] font-medium text-white whitespace-nowrap transition-all duration-200 hover:border-blue-400/60 hover:bg-[#3B82F6] hover:text-white"
          >
            Order
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
