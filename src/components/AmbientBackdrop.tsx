import { useEffect, useRef } from 'react';

interface BokehOrb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  hue: string;
  alpha: number;
  phase: number;
}

export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!progressRef.current) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressRef.current.style.transform = `scaleX(${ratio})`;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const orbs: BokehOrb[] = [
      { x: width * 0.16, y: height * 0.18, radius: 340, vx: 0.14, vy: 0.08, hue: '59, 130, 246', alpha: 0.12, phase: 0 },
      { x: width * 0.82, y: height * 0.25, radius: 380, vx: -0.11, vy: 0.09, hue: '139, 92, 246', alpha: 0.09, phase: 1.8 },
      { x: width * 0.55, y: height * 0.78, radius: 310, vx: 0.09, vy: -0.07, hue: '34, 211, 238', alpha: 0.075, phase: 3.1 },
      { x: width * 0.25, y: height * 0.65, radius: 220, vx: 0.08, vy: -0.05, hue: '59, 130, 246', alpha: 0.06, phase: 4.5 },
    ];

    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + (i % 3) * 0.65,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.08 - Math.random() * 0.18,
      alpha: 0.14 + Math.random() * 0.22,
    }));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const orb of orbs) {
        const pulse = 1 + Math.sin(t * 0.0005 + orb.phase) * 0.08;
        const r = orb.radius * pulse;
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, r);
        grad.addColorStop(0, `rgba(${orb.hue}, ${orb.alpha})`);
        grad.addColorStop(0.55, `rgba(${orb.hue}, ${orb.alpha * 0.3})`);
        grad.addColorStop(1, `rgba(${orb.hue}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const m of motes) {
        ctx.fillStyle = `rgba(191, 219, 254, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (prefersReduced) {
      draw(0);
      return;
    }

    let rafId = 0;
    const tick = (t: number) => {
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < -orb.radius * 0.5 || orb.x > width + orb.radius * 0.5) orb.vx *= -1;
        if (orb.y < -orb.radius * 0.5 || orb.y > height + orb.radius * 0.5) orb.vy *= -1;
      }
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;
      }
      draw(t);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#06070B]"
      >
        <canvas ref={canvasRef} className="h-full w-full opacity-95" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.85) 0.5px, transparent 0.5px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      {/* Ultra-crisp scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px] bg-white/[0.04]"
      >
        <div
          ref={progressRef}
          className="h-full origin-left scale-x-0 bg-gradient-to-r from-[#22D3EE] via-[#3B82F6] to-[#8B5CF6]"
        />
      </div>
    </>
  );
}
