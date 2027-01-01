import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId } from '../types/studio';

interface ServicesSectionProps {
  onSelectService: (categoryId: CategoryId) => void;
}

const SERVICE_DELIVERABLES: Record<CategoryId, string[]> = {
  commercials: [
    'Hook-first ad scripting & shot plan',
    'Photoreal product lighting & camera moves',
    'Sound design, voiceover & music bed',
    'Exported for landing pages & paid feeds',
  ],
  explainers: [
    'Clear step-by-step product walkthrough',
    'Visual ingredient & feature callouts',
    'Clean brand-matched color grading',
    'Optimized for PDPs, Amazon & sales pages',
  ],
  shorts: [
    'Consistent stylized 3D character design',
    'Punchy comedic or narrative pacing',
    'Built natively for vertical 9:16 retention',
    'Optional alternate hooks for ad testing',
  ],
  stories: [
    'Emotion-first narrative arc & direction',
    'Seasonal & holiday world-building',
    'Cinema-grade audio mix & pacing',
    'Full HD master ready for broad release',
  ],
};

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="relative z-10 border-t border-white/[0.07] bg-[#090B11]/60 py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="reveal max-w-2xl">
          <p className="text-[13px] font-medium text-blue-300/95">
            Studio Capabilities
          </p>
          <h2
            className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold tracking-[-0.025em] text-white"
            style={{ textWrap: 'balance' }}
          >
            Four production formats built to convert
          </h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-slate-400">
            Every engagement includes creative direction, custom animation, sound design,
            and launch-ready exports—no generic templates or recycled stock clips.
          </p>
        </div>

        {/* Asymmetric Bento 4-Service Breakdown */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
          {CATEGORIES.map((cat, idx) => {
            const isWide = idx === 0 || idx === 3;
            return (
              <div
                key={cat.id}
                className={`reveal flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0D1017] p-7 transition-all duration-300 hover:border-blue-400/40 sm:p-8 ${
                  isWide ? 'md:col-span-7' : 'md:col-span-5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-4 text-[13px]">
                    <span className="font-timecode text-blue-300">{cat.num}</span>
                    <span className="text-slate-400">
                      {cat.turnaround} · {cat.startingFormat}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
                    {cat.title}
                  </h3>

                  <p className="mt-3 max-w-[56ch] text-[14.5px] leading-relaxed text-slate-400">
                    {cat.description}
                  </p>

                  <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {SERVICE_DELIVERABLES[cat.id].map((line) => (
                      <li
                        key={line}
                        className="text-[13.5px] leading-snug text-slate-200/90"
                      >
                        <span className="mr-2 text-blue-400" aria-hidden="true">
                          —
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
                  <span className="text-[12.5px] text-slate-400">{cat.idealFor}</span>
                  <button
                    type="button"
                    onClick={() => onSelectService(cat.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-semibold text-blue-300 whitespace-nowrap transition-colors hover:text-white"
                  >
                    Start Project
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
