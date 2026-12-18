// Tiny dependency-free confetti burst
const COLORS = ['#DE3220', '#FFC72C', '#1FB79A', '#3D5AFE', '#FF8A3D', '#B05CFF'];

export function confetti({ x = 0.5, y = 0.45, count = 110 } = {}) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  document.body.appendChild(canvas);
  const g = canvas.getContext('2d');
  g.scale(dpr, dpr);

  const parts = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2;
    const v = 4 + Math.random() * 9;
    return {
      x: window.innerWidth * x, y: window.innerHeight * y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5,
      w: 6 + Math.random() * 7, h: 4 + Math.random() * 6,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      c: COLORS[Math.floor(Math.random() * COLORS.length)], life: 0,
    };
  });

  let frame = 0;
  const tick = () => {
    frame += 1;
    g.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of parts) {
      p.vy += 0.28; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life += 1;
      g.save();
      g.globalAlpha = Math.max(0, 1 - p.life / 110);
      g.translate(p.x, p.y); g.rotate(p.r);
      g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.restore();
    }
    if (frame < 120) requestAnimationFrame(tick); else canvas.remove();
  };
  requestAnimationFrame(tick);
}
