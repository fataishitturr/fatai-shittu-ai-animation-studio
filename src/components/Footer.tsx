import { STUDIO_INFO } from '../data/catalog';
import { StudioLogo } from './StudioLogo';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#06070B] py-14">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <StudioLogo size="footer" />
          <div>
            <p className="font-display text-lg font-semibold text-white">
              {STUDIO_INFO.brandName}
            </p>
            <p className="font-editorial text-[16px] italic text-blue-200/90">
              {STUDIO_INFO.motto}
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[14px] text-slate-400"
        >
          <a href="#showreel" className="transition-colors hover:text-white">
            Showreel
          </a>
          <a href="#services" className="transition-colors hover:text-white">
            Services
          </a>
          <a href="#process" className="transition-colors hover:text-white">
            Process
          </a>
          <a href="#contact" className="transition-colors hover:text-white">
            Contact
          </a>
          <a
            href={`mailto:${STUDIO_INFO.email}`}
            className="text-blue-300 transition-colors hover:text-white"
          >
            {STUDIO_INFO.email}
          </a>
        </nav>
      </div>

      <div className="mx-auto mt-10 flex max-w-[1320px] flex-col justify-between gap-2 border-t border-white/[0.06] px-5 pt-6 text-[12.5px] text-slate-500 sm:flex-row sm:px-8">
        <p>
          © 2026 {STUDIO_INFO.owner} · {STUDIO_INFO.brandName}. All rights reserved.
        </p>
        <p>Protected sample previews · Custom commercial licensing available on request.</p>
      </div>
    </footer>
  );
}
