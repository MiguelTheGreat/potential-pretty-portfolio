import { useEffect, useRef } from 'react';
import { SECTIONS } from '../data/abigail';
import { flightStore } from '../choreography/flightStore';
import { clamp, lerp, smoothstep, WIPE_START } from '../scene/flightPaths';

interface Circle {
  x: number;
  y: number;
  r: number;
}

/**
 * Pure 2D Flat Illustrated Clouds Canvas (ZERO 3D spheres, ZERO gradients!).
 * Uses a 2-pass outer-stroke-then-fill technique so every cloud and every
 * directional cloud curtain renders as ONE unified, crisp flat silhouette
 * with ZERO internal overlapping circle lines.
 */
export function FlatCloudsCanvas() {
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

    // Helper: push a 4-puff flat cloud cluster into a circle list
    const addCloudPuffs = (list: Circle[], cx: number, cy: number, r: number) => {
      list.push(
        { x: cx - r * 0.62, y: cy + r * 0.10, r: r * 0.50 },
        { x: cx - r * 0.14, y: cy - r * 0.22, r: r * 0.62 },
        { x: cx + r * 0.42, y: cy - r * 0.06, r: r * 0.52 },
        { x: cx + r * 0.76, y: cy + r * 0.14, r: r * 0.38 },
        { x: cx + r * 0.08, y: cy + r * 0.16, r: r * 0.52 }
      );
    };

    // 2-pass unified flat cloud renderer: outer silhouette stroke first, then solid flat fill
    const renderUnifiedClouds = (circles: Circle[], fill: string, stroke: string, alpha = 1) => {
      if (circles.length === 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // Pass 1: Outer contour (drawn slightly expanded behind the fills)
      ctx.fillStyle = stroke;
      for (const c of circles) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r + 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pass 2: Clean flat interior fill — completely erases all internal circle overlaps!
      ctx.fillStyle = fill;
      for (const c of circles) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const startTime = performance.now();

    const frame = (now: number) => {
      const tSec = (now - startTime) / 1000;
      ctx.clearRect(0, 0, w, h);

      const p = flightStore.progress;
      const maxSeg = SECTIONS.length - 2;
      const seg = clamp(Math.floor(p), 0, maxSeg);
      const frac = p >= SECTIONS.length - 1 ? 0 : p - seg;
      const isWiping = p < SECTIONS.length - 1 && frac > WIPE_START;
      const wipeT = isWiping ? smoothstep(WIPE_START, 1.0, frac) : 0;

      const curIdx = clamp(Math.round(p), 0, SECTIONS.length - 1);
      const sec = SECTIONS[curIdx];

      // 1. Unified flat corner clouds hugging bottom-left & bottom-right
      const cornerR = Math.min(w, h) * 0.11;
      const drift = Math.sin(tSec * 0.45) * 12;
      const cornerCircles: Circle[] = [];
      addCloudPuffs(cornerCircles, w * 0.03 + drift, h * 0.96, cornerR);
      addCloudPuffs(cornerCircles, w * 0.97 - drift, h * 0.95, cornerR * 1.06);
      renderUnifiedClouds(cornerCircles, sec.cloudFill, sec.cloudStroke, 0.96);

      // 2. Unified 2D Directional Cloud-Curtain Wipe directly trailing the 2.5D biplane
      if (isWiping) {
        const env = Math.sin(wipeT * Math.PI);
        if (env > 0.01) {
          const nextSec = SECTIONS[Math.min(seg + 1, SECTIONS.length - 1)];
          const wipeFill = nextSec.dark ? '#242529' : '#FFFFFF';
          const wipeStroke = nextSec.dark ? '#383A42' : '#DDD2CC';
          const dir = SECTIONS[seg].wipeOut;
          const count = 9;
          const puffR = Math.max(w, h) * 0.135;
          const wipeCircles: Circle[] = [];

          for (let i = 0; i < count; i++) {
            const u = i / (count - 1);
            let cx = 0;
            let cy = 0;

            if (dir === 'ltr') {
              const wallX = lerp(-w * 0.18, w * 1.18, wipeT);
              cx = wallX - 24 - Math.sin(u * Math.PI) * 32;
              cy = u * h;
            } else if (dir === 'rtl') {
              const wallX = lerp(w * 1.18, -w * 0.18, wipeT);
              cx = wallX + 24 + Math.sin(u * Math.PI) * 32;
              cy = u * h;
            } else if (dir === 'btt') {
              const wallY = lerp(h * 1.18, -h * 0.18, wipeT);
              cx = u * w;
              cy = wallY + 26 + Math.sin(u * Math.PI) * 26;
            } else if (dir === 'diag-tr-bl') {
              const dx = lerp(w * 1.18, -w * 0.18, wipeT);
              const dy = lerp(-h * 0.18, h * 1.18, wipeT);
              const perp = (u - 0.5) * Math.hypot(w, h) * 1.05;
              cx = dx + perp * 0.65;
              cy = dy + perp * 0.65;
            } else if (dir === 'diag-tl-br') {
              const dx = lerp(-w * 0.18, w * 1.18, wipeT);
              const dy = lerp(-h * 0.18, h * 1.18, wipeT);
              const perp = (u - 0.5) * Math.hypot(w, h) * 1.05;
              cx = dx - perp * 0.65;
              cy = dy + perp * 0.65;
            } else {
              const dx = lerp(-w * 0.18, w * 1.18, wipeT);
              const dy = lerp(h * 1.18, -h * 0.18, wipeT);
              const perp = (u - 0.5) * Math.hypot(w, h) * 1.05;
              cx = dx + perp * 0.65;
              cy = dy + perp * 0.65;
            }

            addCloudPuffs(wipeCircles, cx, cy, puffR * (0.88 + 0.16 * Math.sin(u * Math.PI)));
          }

          renderUnifiedClouds(wipeCircles, wipeFill, wipeStroke, Math.min(1, env * 1.6));
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="flat-clouds-layer" aria-hidden="true" />;
}
