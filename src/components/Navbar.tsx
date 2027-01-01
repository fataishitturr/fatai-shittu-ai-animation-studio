import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { STUDIO_INFO } from '../data/catalog';
import { StudioLogo } from './StudioLogo';

interface NavbarProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { label: 'Showreel', href: '#showreel' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onBookClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'border-b border-white/[0.08] bg-[#06070B]/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-[#06070B]/35 backdrop-blur-sm'
      }`}
    >
      {/* Strict 3-zone Top Bar Contract */}
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Prominent animated logo + single-line wordmark */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-3 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-full pr-2"
        >
          <StudioLogo size="nav" />
          <span className="font-display text-[17px] font-semibold tracking-tight text-white transition-colors group-hover:text-blue-200 whitespace-nowrap shrink-0">
            {STUDIO_INFO.brandName}
          </span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-slate-300"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1px] after:origin-left after:scale-x-0 after:bg-[#3B82F6] after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile hamburger */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#3B82F6] px-5 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_0_24px_rgba(59,130,246,0.35)] transition-all duration-200 hover:bg-[#2563EB] hover:shadow-[0_0_32px_rgba(59,130,246,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Book a Film
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#0D1017] text-slate-200 transition-colors hover:border-white/25 hover:text-white md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#06070B]/98 px-5 py-6 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center rounded-lg px-3 font-display text-lg font-medium text-slate-200 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookClick();
            }}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#3B82F6] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2563EB]"
          >
            Book a Film
          </button>
        </div>
      )}
    </header>
  );
}
