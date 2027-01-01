import { useState } from 'react';
import { FolderLock, ArrowUpRight } from 'lucide-react';
import type { CategoryId, VideoItem } from '../types/studio';
import { CATEGORIES } from '../data/catalog';
import { VideoCard } from './VideoCard';

interface ScreeningRoomProps {
  videos: VideoItem[];
  onPlayVideo: (video: VideoItem) => void;
  onOrderVideo: (video: VideoItem) => void;
  onOrderCategory: (categoryId: CategoryId) => void;
  onOpenVault: () => void;
}

export function ScreeningRoom({
  videos,
  onPlayVideo,
  onOrderVideo,
  onOrderCategory,
  onOpenVault,
}: ScreeningRoomProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | CategoryId>('all');

  const visibleCategories =
    activeFilter === 'all'
      ? CATEGORIES
      : CATEGORIES.filter((c) => c.id === activeFilter);

  return (
    <section
      id="showreel"
      className="relative z-10 mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28"
    >
      {/* Section Header */}
      <div className="reveal flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-blue-300/95">
            Screening Room · {videos.length} Sample Productions
          </p>
          <h2
            className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold tracking-[-0.025em] text-white"
            style={{ textWrap: 'balance' }}
          >
            Browse by campaign style
          </h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-slate-400">
            Click any film to preview it inside our protected screening player. Found a
            direction that fits your brand? Hit Order to prefill your project brief in one click.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenVault}
          className="inline-flex min-h-[44px] self-start items-center gap-2 rounded-lg border border-white/12 bg-[#0D1017] px-4 py-2.5 text-[13.5px] font-medium text-slate-200 whitespace-nowrap transition-all duration-200 hover:border-blue-400/50 hover:text-white lg:self-auto"
        >
          <FolderLock className="h-4 w-4 text-blue-400" />
          Studio Vault
        </button>
      </div>

      {/* Interactive Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter videos by category"
        className="mt-9 flex items-center gap-2 overflow-x-auto pb-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeFilter === 'all'}
          onClick={() => setActiveFilter('all')}
          className={`shrink-0 rounded-lg px-4 py-2.5 text-[13.5px] font-medium whitespace-nowrap transition-all duration-200 ${
            activeFilter === 'all'
              ? 'bg-[#3B82F6] text-white shadow-[0_0_24px_rgba(59,130,246,0.35)]'
              : 'border border-white/10 bg-[#0D1017] text-slate-300 hover:border-white/25 hover:text-white'
          }`}
        >
          All Films <span className="font-timecode ml-1 opacity-80">{videos.length}</span>
        </button>

        {CATEGORIES.map((cat) => {
          const count = videos.filter((v) => v.category === cat.id).length;
          const active = activeFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveFilter(cat.id)}
              className={`shrink-0 rounded-lg px-4 py-2.5 text-[13.5px] font-medium whitespace-nowrap transition-all duration-200 ${
                active
                  ? 'bg-[#3B82F6] text-white shadow-[0_0_24px_rgba(59,130,246,0.35)]'
                  : 'border border-white/10 bg-[#0D1017] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {cat.num}. {cat.shortTitle}{' '}
              <span className="font-timecode ml-1 opacity-80">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Categorized Video Sections */}
      <div className="mt-14 space-y-20">
        {visibleCategories.map((cat) => {
          const catVideos = videos.filter((v) => v.category === cat.id);
          return (
            <div key={cat.id} className="reveal">
              <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-6 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 text-[13px] text-slate-400">
                    <span className="font-timecode text-blue-300">{cat.num}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{catVideos.length} videos</span>
                    <span aria-hidden="true">·</span>
                    <span>{cat.turnaround}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
                    {cat.num}. {cat.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-slate-400">
                    {cat.description}
                  </p>
                  <p className="mt-2 text-[13px] text-slate-300/90">
                    <span className="font-editorial italic text-blue-200/90">Ideal for:</span>{' '}
                    {cat.idealFor}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOrderCategory(cat.id)}
                  className="inline-flex min-h-[44px] shrink-0 self-start items-center gap-1.5 rounded-lg border border-blue-400/35 bg-[#3B82F6]/10 px-4 py-2.5 text-[13.5px] font-medium text-blue-200 whitespace-nowrap transition-all duration-200 hover:bg-[#3B82F6] hover:text-white md:self-auto"
                >
                  Order {cat.shortTitle}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              {catVideos.length > 0 ? (
                <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {catVideos.map((video, idx) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      index={idx}
                      onPlay={onPlayVideo}
                      onOrder={onOrderVideo}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-7 rounded-2xl border border-dashed border-white/12 bg-[#0D1017]/60 px-6 py-12 text-center text-[14px] text-slate-400">
                  No videos in this category yet. Open Studio Vault to upload or move a film here.
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
