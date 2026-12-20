import { useEffect, useRef } from 'react';

interface Charm {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  type: 'glider' | 'stamp' | 'star';
  color: string;
}

const charmQueue: Charm[] = [];

export function spawnSkyCharm(x: number, y: number) {
  const types: Charm['type'][] = ['glider', 'stamp', 'star'];
  const colors = ['#c83e37', '#e59843', '#4f82ba', '#d97b96', '#4ba37e'];
  charmQueue.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 95,
    vy: -45 - Math.random() * 85,
    rot: (Math.random() - 0.5) * 0.9,
    vrot: (Math.random() - 0.5) * 2.6,
    size: 15 + Math.random() * 13,
    type: types[Math.floor(Math.random() * types.length)],
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

export function spawnCharmShower() {
  const w = window.innerWidth;
  for (let i = 0; i < 8; i++) {
    spawnSkyCharm(w * (0.14 + Math.random() * 0.72), -18 - Math.random() * 75);
  }
}

export function SkyCharmsOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let raf = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle welcome charm drop on arrival
    const welcomeTimer = window.setTimeout(() => {
      for (let i = 0; i < 3; i++) {
        spawnSkyCharm(w * (0.74 + i * 0.06), -20 - i * 32);
      }
    }, 650);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);

      for (let i = charmQueue.length - 1; i >= 0; i--) {
        const c = charmQueue[i];
        c.vy += 265 * dt;
        c.vx *= 1 - 0.35 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;

        if (c.y > h + 70) {
          charmQueue.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        if (c.type === 'glider') {
          ctx.fillStyle = '#fffaf0';
          ctx.strokeStyle = '#241a18';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(c.size, 0);
          ctx.lineTo(-c.size * 0.9, -c.size * 0.54);
          ctx.lineTo(-c.size * 0.45, 0);
          ctx.lineTo(-c.size * 0.9, c.size * 0.54);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (c.type === 'stamp') {
          ctx.fillStyle = '#fff9ee';
          ctx.strokeStyle = '#241a18';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-c.size * 0.72, -c.size * 0.58, c.size * 1.44, c.size * 1.16, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = c.color;
          ctx.beginPath();
          ctx.arc(0, 0, c.size * 0.32, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = c.color;
          ctx.strokeStyle = '#241a18';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            const ax = Math.cos(a) * c.size * 0.72;
            const ay = Math.sin(a) * c.size * 0.72;
            const mx = Math.cos(a + Math.PI / 4) * c.size * 0.24;
            const my = Math.sin(a + Math.PI / 4) * c.size * 0.24;
            if (k === 0) ctx.moveTo(ax, ay);
            else ctx.lineTo(ax, ay);
            ctx.lineTo(mx, my);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(welcomeTimer);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="charms-canvas-layer" aria-hidden="true" />;
}
