const MARQUEE_ITEMS = [
  'Brand & Product Commercials',
  'Product Explainers & Tutorials',
  '3D & Animated Shorts',
  'Story Films & Seasonal Campaigns',
  'Ideas → Animation → Reality',
  'Custom Sound Design & Grading',
];

export function MarqueeDivider() {
  const track = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-hidden="true"
      className="marquee-wrap relative z-10 overflow-hidden border-y border-white/[0.07] bg-[#0D1017]/55 py-4 backdrop-blur-sm"
    >
      <div className="marquee-track flex items-center">
        {track.map((text, index) => (
          <div key={`${text}-${index}`} className="flex shrink-0 items-center">
            <span
              className={`px-7 text-[15px] tracking-tight whitespace-nowrap sm:text-[17px] ${
                text.includes('→')
                  ? 'font-editorial italic text-blue-300/90 text-[18px] sm:text-[20px]'
                  : 'font-display font-medium text-slate-300/85'
              }`}
            >
              {text}
            </span>
            <span className="text-blue-400/55" aria-hidden="true">
              ·
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
