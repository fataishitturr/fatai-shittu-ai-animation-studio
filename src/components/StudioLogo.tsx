import { STUDIO_INFO } from '../data/catalog';

interface StudioLogoProps {
  size?: 'nav' | 'hero' | 'footer';
  className?: string;
}

const SIZE_MAP = {
  nav: {
    outer: 'h-11 w-11 sm:h-12 sm:w-12',
    padding: 'p-[2.5px]',
    ringInset: '-inset-[3px]',
    outerRingInset: '-inset-[6px]',
    glowInset: '-inset-2',
  },
  hero: {
    outer: 'h-24 w-24 sm:h-28 sm:w-28',
    padding: 'p-[3.5px]',
    ringInset: '-inset-[4px]',
    outerRingInset: '-inset-[10px]',
    glowInset: '-inset-6',
  },
  footer: {
    outer: 'h-16 w-16',
    padding: 'p-[3px]',
    ringInset: '-inset-[3.5px]',
    outerRingInset: '-inset-[8px]',
    glowInset: '-inset-4',
  },
};

export function StudioLogo({ size = 'nav', className = '' }: StudioLogoProps) {
  const cfg = SIZE_MAP[size];

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${cfg.outer} ${
        size === 'hero' ? 'logo-float' : ''
      } ${className}`}
    >
      {/* Breathing neon ambient bloom */}
      <span
        aria-hidden="true"
        className={`logo-glow-pulse pointer-events-none absolute ${cfg.glowInset} rounded-full bg-gradient-to-tr from-[#22D3EE]/35 via-[#3B82F6]/30 to-[#A855F7]/35 blur-xl`}
      />

      {/* Counter-rotating subtle orbital halo */}
      <span
        aria-hidden="true"
        className={`logo-aura-ring-outer pointer-events-none absolute ${cfg.outerRingInset} rounded-full p-[1.5px] opacity-65`}
        style={{
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      {/* Fast rotating primary electric cobalt / cyan / purple rim aura */}
      <span
        aria-hidden="true"
        className={`logo-aura-ring pointer-events-none absolute ${cfg.ringInset} rounded-full blur-[1px]`}
      />

      {/* Dark obsidian cutout bevel holding the emblem crisp and prominent */}
      <span
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#06070B] ${cfg.padding} ring-1 ring-white/25 shadow-[0_0_24px_rgba(59,130,246,0.45)]`}
      >
        <img
          src={STUDIO_INFO.logoPath}
          alt="AI Animation Studio circular emblem"
          referrerPolicy="no-referrer"
          draggable={false}
          className="h-full w-full rounded-full object-cover scale-[1.06]"
        />
      </span>
    </div>
  );
}
