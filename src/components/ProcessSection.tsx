import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PROCESS_ACTS, STUDIO_INFO } from '../data/catalog';

interface ProcessSectionProps {
  onStartBrief: () => void;
}

export function ProcessSection({ onStartBrief }: ProcessSectionProps) {
  const [activeAct, setActiveAct] = useState(0);
  const current = PROCESS_ACTS[activeAct];

  return (
    <section
      id="process"
      className="relative z-10 mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-28"
    >
      <div className="reveal flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="font-editorial text-xl italic text-blue-300/95">
            {STUDIO_INFO.motto}
          </p>
          <h2
            className="mt-1.5 font-display text-[clamp(2rem,3.4vw,3rem)] font-bold tracking-[-0.025em] text-white"
            style={{ textWrap: 'balance' }}
          >
            A transparent three-act production process
          </h2>
        </div>
        <p className="text-[14px] text-slate-400">
          Typical delivery in <span className="text-white font-medium">{STUDIO_INFO.deliveryWindow}</span>
        </p>
      </div>

      {/* Interactive Act Selector + Detail Stage */}
      <div className="reveal mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: 3 clickable act buttons */}
        <div className="flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08] lg:col-span-5">
          {PROCESS_ACTS.map((item, idx) => {
            const isActive = activeAct === idx;
            return (
              <button
                key={item.act}
                type="button"
                onClick={() => setActiveAct(idx)}
                className={`group flex w-full items-start justify-between gap-4 py-6 text-left transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-timecode text-[13px] ${
                        isActive ? 'text-blue-400' : 'text-slate-500'
                      }`}
                    >
                      Act {item.act}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span className="text-[12.5px] text-slate-400">{item.duration}</span>
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {item.phase}
                  </p>
                  <p className="mt-1 text-[13.5px] text-slate-400">{item.headline}</p>
                </div>

                <ArrowRight
                  className={`mt-2 h-5 w-5 shrink-0 transition-all duration-200 ${
                    isActive
                      ? 'translate-x-0 text-blue-400 opacity-100'
                      : '-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-60'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right: Active Act stage */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0D1017] p-7 sm:p-10 lg:col-span-7">
          <div>
            {/* Progress hairline across 3 acts */}
            <div className="mb-8 flex items-center gap-2">
              {PROCESS_ACTS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${
                    idx <= activeAct ? 'bg-[#3B82F6]' : 'bg-white/[0.08]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2 text-[13px] text-blue-300">
              <span className="font-timecode">Act {current.act}</span>
              <span aria-hidden="true">·</span>
              <span>{current.duration}</span>
            </div>

            <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {current.phase}:{' '}
              <span className="font-editorial font-medium italic text-blue-200">
                {current.headline}
              </span>
            </h3>

            <p className="mt-5 max-w-[60ch] text-[16px] leading-[1.7] text-slate-300">
              {current.summary}
            </p>

            <div className="mt-8 border-t border-white/[0.08] pt-6">
              <p className="text-[12.5px] font-medium text-slate-400">
                What you receive in this act
              </p>
              <ul className="mt-3.5 space-y-2.5">
                {current.deliverables.map((del) => (
                  <li key={del} className="text-[14.5px] text-slate-200">
                    <span className="mr-2.5 text-blue-400" aria-hidden="true">
                      →
                    </span>
                    {del}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[13px] text-slate-400">
              {PROCESS_ACTS.map((a, idx) => (
                <button
                  key={a.act}
                  type="button"
                  onClick={() => setActiveAct(idx)}
                  className={`transition-colors ${
                    idx === activeAct ? 'text-white font-medium' : 'hover:text-slate-200'
                  }`}
                >
                  {a.phase}
                  {idx < PROCESS_ACTS.length - 1 ? <span className="ml-2 text-slate-600">→</span> : null}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onStartBrief}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-[13.5px] font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#2563EB]"
            >
              Start Act 01 Brief
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
