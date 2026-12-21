import { useEffect, useRef } from 'react';
import { SECTIONS } from '../data/abigail';
import { flightStore, triggerBarrelRoll } from '../choreography/flightStore';
import {
  clamp,
  getPhaseBreakdown,
  computeWipeGeometry
} from '../scene/flightPaths';
import { drawLivingVignettes } from './LivingVignettes';

interface Circle {
  x: number;
  y: number;
  r: number;
}

interface ContrailPuff {
  x: number;
  y: number;
  r: number;
  life: number;
  dark: boolean;
}

interface DropCharm {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  kind: 'glider' | 'star' | 'burst';
  color: string;
  life: number;
}

const dropCharms: DropCharm[] = [];

export function spawnPaperCharm(x: number, y: number, burst = false) {
  const palette = ['#c23932', '#e6b458', '#5287c4', '#d97b96', '#4aa17d'];
  if (burst) {
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
      const spd = 95 + Math.random() * 120;
      dropCharms.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6.5,
        size: 10 + Math.random() * 7,
        kind: 'burst',
        color: palette[i % palette.length],
        life: 1
      });
    }
    return;
  }

  dropCharms.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 90,
    vy: -55 - Math.random() * 65,
    rot: (Math.random() - 0.5) * 0.8,
    vrot: (Math.random() - 0.5) * 2.4,
    size: 14 + Math.random() * 8,
    kind: Math.random() > 0.42 ? 'glider' : 'star',
    color: palette[Math.floor(Math.random() * palette.length)],
    life: 1
  });
}

function addCloudPuffs(list: Circle[], cx: number, cy: number, r: number) {
  list.push(
    { x: cx - r * 0.62, y: cy + r * 0.10, r: r * 0.52 },
    { x: cx - r * 0.14, y: cy - r * 0.22, r: r * 0.64 },
    { x: cx + r * 0.42, y: cy - r * 0.06, r: r * 0.54 },
    { x: cx + r * 0.76, y: cy + r * 0.14, r: r * 0.40 },
    { x: cx + r * 0.08, y: cy + r * 0.16, r: r * 0.54 }
  );
}

function renderUnifiedClouds(
  ctx: CanvasRenderingContext2D,
  circles: Circle[],
  fill: string,
  stroke: string,
  alpha = 1
) {
  if (circles.length === 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = stroke;
  for (const c of circles) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r + 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  for (const c of circles) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke?: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const ax = Math.cos(a) * r;
    const ay = Math.sin(a) * r;
    const mx = Math.cos(a + Math.PI / 4) * r * 0.3;
    const my = Math.sin(a + Math.PI / 4) * r * 0.3;
    if (k === 0) ctx.moveTo(ax, ay);
    else ctx.lineTo(ax, ay);
    ctx.lineTo(mx, my);
  }
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * BACKGROUND 2D STORYBOOK WORLD CANVAS (z-index: 6 — strictly BEHIND typography & images!).
 * Renders:
 *  - PonPon floating pastel balloons (Section 2)
 *  - Bangkok temple spire & drifting lotus petals (Section 5)
 *  - Swaying Filipino Parol star lanterns (Section 6)
 *  - Starry charcoal night, crescent moon & runway beacons (Sections 8 & 10)
 *  - Rushing flat 2D wind speed-lines & passing clouds during Follow-Cam PoV shots!
 *  - Live plane contrails & click-dropped paper gliders
 */
export function WorldBgCanvas() {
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

    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input')) return;
      const dist = Math.hypot(
        e.clientX - flightStore.planeScreenX,
        e.clientY - flightStore.planeScreenY
      );
      if (dist < 105) {
        triggerBarrelRoll();
        spawnPaperCharm(flightStore.planeScreenX, flightStore.planeScreenY, true);
      } else {
        spawnPaperCharm(e.clientX, e.clientY, false);
      }
    };
    window.addEventListener('click', onGlobalClick);

    const contrails: ContrailPuff[] = [];
    let emitAcc = 0;

    const stars = Array.from({ length: 52 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.86,
      r: 1.2 + Math.random() * 2.1,
      phase: Math.random() * Math.PI * 2
    }));

    const petals = Array.from({ length: 20 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: -0.02 - Math.random() * 0.028,
      vy: 0.015 + Math.random() * 0.022,
      rot: Math.random() * Math.PI * 2,
      size: 5 + Math.random() * 4.5
    }));

    const windLines = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 70 + Math.random() * 140,
      speed: 1.1 + Math.random() * 1.4
    }));

    const aboutBalloons = [
      { x: 0.90, y: 0.24, r: 28, color: '#e66c5c', phase: 0.3 },
      { x: 0.94, y: 0.56, r: 34, color: '#6b94cc', phase: 1.7 },
      { x: 0.07, y: 0.28, r: 22, color: '#f3b391', phase: 2.8 }
    ];

    const drawParol = (cx: number, cy: number, r: number, sway: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.rotate(sway);

      ctx.strokeStyle = 'rgba(194, 57, 50, 0.36)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.8);
      ctx.lineTo(0, -r);
      ctx.stroke();

      ctx.strokeStyle = '#d99a3c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#e5a93c';
      ctx.strokeStyle = '#c23932';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.42;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#c23932';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#c23932';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, r * 0.85);
      ctx.lineTo(-r * 0.58, r * 1.48);
      ctx.moveTo(r * 0.45, r * 0.85);
      ctx.lineTo(r * 0.58, r * 1.48);
      ctx.stroke();

      ctx.restore();
    };

    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const tSec = now / 1000;
      ctx.clearRect(0, 0, w, h);

      const p = flightStore.progress;
      const curIdx = clamp(Math.round(p), 0, SECTIONS.length - 1);
      const sec = SECTIONS[curIdx];

      // 1. Section-specific lived-in flat 2D props (strictly behind typography!)
      // Section 1 (About): PonPon floating pastel balloons on thin ink strings
      const a1 = clamp(1 - Math.abs(p - 1) * 2.2, 0, 1);
      if (a1 > 0.02) {
        ctx.save();
        ctx.globalAlpha = a1 * 0.92;
        for (const b of aboutBalloons) {
          const bx = b.x * w + Math.sin(tSec * 0.75 + b.phase) * 14;
          const by = b.y * h + Math.cos(tSec * 1.05 + b.phase) * 16;
          ctx.strokeStyle = 'rgba(24, 20, 19, 0.35)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(bx, by + b.r);
          ctx.quadraticCurveTo(bx - 8, by + b.r + 34, bx + 5, by + b.r + 70);
          ctx.stroke();

          ctx.fillStyle = b.color;
          ctx.strokeStyle = '#181413';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(bx, by, b.r * 0.88, b.r, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = 'rgba(255,255,255,0.42)';
          ctx.beginPath();
          ctx.ellipse(bx - b.r * 0.28, by - b.r * 0.3, b.r * 0.16, b.r * 0.28, -0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Section 4 (Pantene Bangkok): Golden temple spire + drifting lotus petals
      const a4 = clamp(1 - Math.abs(p - 4) * 2.2, 0, 1);
      if (a4 > 0.02) {
        ctx.save();
        ctx.globalAlpha = a4 * 0.3;
        ctx.fillStyle = '#c98834';
        const bx = w * 0.06;
        ctx.beginPath();
        ctx.moveTo(bx - 28, h);
        ctx.lineTo(bx - 14, h - 48);
        ctx.lineTo(bx, h - 102);
        ctx.lineTo(bx + 14, h - 48);
        ctx.lineTo(bx + 28, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = a4 * 0.7;
        for (const pt of petals) {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rot += dt * 1.25;
          if (pt.x < -0.05) pt.x = 1.05;
          if (pt.y > 1.05) pt.y = -0.05;
          ctx.save();
          ctx.translate(pt.x * w, pt.y * h);
          ctx.rotate(pt.rot);
          ctx.fillStyle = '#e89880';
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.size, pt.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // Section 5 (Maggi Pasko): Swaying flat Filipino Parol star lanterns
      const a5 = clamp(1 - Math.abs(p - 5) * 2.2, 0, 1);
      if (a5 > 0.02) {
        drawParol(w * 0.11, h * 0.14, 21, Math.sin(tSec * 1.2) * 0.08, a5 * 0.86);
        drawParol(w * 0.21, h * 0.10, 14, Math.cos(tSec * 1.4) * 0.10, a5 * 0.72);
        drawParol(w * 0.89, h * 0.85, 19, Math.sin(tSec * 1.1 + 1) * 0.07, a5 * 0.78);
      }

      // Sections 7 & 9 (Speaking & Connect — Deep Charcoal): Stars, Crescent Moon, Runway Beacons
      const aDark = Math.max(
        clamp(1 - Math.abs(p - 7) * 2.1, 0, 1),
        clamp(1 - Math.abs(p - 9) * 2.1, 0, 1)
      );
      if (aDark > 0.02) {
        ctx.save();
        for (const s of stars) {
          const tw = 0.35 + 0.65 * Math.sin(tSec * 2.1 + s.phase);
          ctx.fillStyle = `rgba(255, 246, 240, ${aDark * tw * 0.6})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = aDark * 0.88;
        const mx = w * 0.74;
        const my = h * 0.12;
        ctx.fillStyle = '#f8d79b';
        ctx.beginPath();
        ctx.arc(mx, my, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181a';
        ctx.beginPath();
        ctx.arc(mx + 6, my - 3, 13, 0, Math.PI * 2);
        ctx.fill();

        const a9 = clamp(1 - Math.abs(p - 9) * 2.2, 0, 1);
        if (a9 > 0.02) {
          const cx = w * 0.5;
          const baseY = h * 0.87;
          for (let i = 0; i < 5; i++) {
            const u = i / 4;
            const spread = 32 + u * 155;
            const ly = baseY + u * (h * 0.11);
            const pulse = 0.45 + 0.55 * Math.sin(tSec * 3.8 - i * 0.7);
            ctx.fillStyle = `rgba(248, 215, 155, ${a9 * pulse * 0.88})`;
            ctx.beginPath();
            ctx.arc(cx - spread, ly, 2.5 + u * 2.5, 0, Math.PI * 2);
            ctx.arc(cx + spread, ly, 2.5 + u * 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 2. GHIBLI WING-TO-WING FOLLOW-CAM RUSHING WIND SPEED-LINES!
      if (flightStore.followIntensity > 0.03) {
        const fi = flightStore.followIntensity;
        const fdx = flightStore.followDirX;
        const fdy = flightStore.followDirY;
        ctx.save();
        ctx.strokeStyle = sec.dark
          ? `rgba(255, 246, 240, ${fi * 0.36})`
          : `rgba(194, 57, 50, ${fi * 0.28})`;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (const wl of windLines) {
          wl.x -= fdx * wl.speed * dt * (0.8 + fi * 1.4);
          wl.y -= fdy * wl.speed * dt * (0.8 + fi * 1.4);
          if (wl.x < -0.15) wl.x += 1.3;
          if (wl.x > 1.15) wl.x -= 1.3;
          if (wl.y < -0.15) wl.y += 1.3;
          if (wl.y > 1.15) wl.y -= 1.3;
          const sx = wl.x * w;
          const sy = wl.y * h;
          const ex = sx - fdx * wl.len * fi;
          const ey = sy - fdy * wl.len * fi;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Live 2D contrail puffs streaming directly from the biplane's tail!
      emitAcc += dt;
      const emitStep = flightStore.isWiping || flightStore.followIntensity > 0.15 ? 0.025 : 0.075;
      if (emitAcc >= emitStep && flightStore.tailScreenX > -120 && flightStore.tailScreenX < w + 120) {
        emitAcc = 0;
        contrails.push({
          x: flightStore.tailScreenX,
          y: flightStore.tailScreenY,
          r: flightStore.isWiping ? 9 : 5.5,
          life: 1,
          dark: sec.dark
        });
      }

      for (let i = contrails.length - 1; i >= 0; i--) {
        const cf = contrails[i];
        cf.life -= dt * 0.78;
        cf.r += dt * 12;
        // During Follow-Cam, contrails also stream backward with the rushing wind!
        if (flightStore.followIntensity > 0.05) {
          cf.x -= flightStore.followDirX * 360 * flightStore.followIntensity * dt;
          cf.y -= flightStore.followDirY * 360 * flightStore.followIntensity * dt;
        }
        if (cf.life <= 0) {
          contrails.splice(i, 1);
          continue;
        }
        ctx.fillStyle = cf.dark
          ? `rgba(255, 246, 240, ${cf.life * 0.45})`
          : `rgba(255, 255, 255, ${cf.life * 0.85})`;
        ctx.beginPath();
        ctx.arc(cf.x, cf.y, cf.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Click-dropped flat paper gliders & barrel-roll star bursts
      for (let i = dropCharms.length - 1; i >= 0; i--) {
        const c = dropCharms[i];
        c.vy += 260 * dt;
        c.vx *= 1 - 0.35 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;
        if (c.kind === 'burst') c.life -= dt * 1.1;
        if (c.y > h + 70 || c.life <= 0) {
          dropCharms.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = c.life;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        if (c.kind === 'glider') {
          ctx.fillStyle = '#fffaf2';
          ctx.strokeStyle = '#181413';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(c.size, 0);
          ctx.lineTo(-c.size * 0.9, -c.size * 0.55);
          ctx.lineTo(-c.size * 0.45, 0);
          ctx.lineTo(-c.size * 0.9, c.size * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          drawFourPointStar(ctx, 0, 0, c.size * 0.75, c.color, '#181413');
        }
        ctx.restore();
      }

      // 5. Charming animated flat ink-and-pastel editorial vignettes along the lower horizon!
      drawLivingVignettes(ctx, p, tSec, w, h);

      // 6. Soft flat corner clouds hugging far bottom corners
      const cornerR = Math.min(w, h) * 0.105;
      const drift = Math.sin(tSec * 0.45) * 10;
      const cornerCircles: Circle[] = [];
      addCloudPuffs(cornerCircles, w * 0.02 + drift, h * 0.97, cornerR);
      addCloudPuffs(cornerCircles, w * 0.98 - drift, h * 0.96, cornerR * 1.05);
      renderUnifiedClouds(ctx, cornerCircles, sec.cloudFill, sec.cloudStroke, 0.96);

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('click', onGlobalClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="world-bg-layer" aria-hidden="true" />;
}

/**
 * FOREGROUND PIXEL-EXACT 2D CLOUD-CURTAIN WIPE CANVAS (z-index: 26).
 * Drawn ONLY during active transition wipes, strictly behind the z:30 biplane!
 */
export function WipeCurtainCanvas() {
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

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      const pb = getPhaseBreakdown(flightStore.progress);

      if (pb.phase === 'wipe') {
        const geom = computeWipeGeometry(pb.wipeDir, pb.wipeT, w, h);
        const nextSec = SECTIONS[Math.min(pb.seg + 1, SECTIONS.length - 1)];
        const wipeFill = nextSec.dark ? '#242529' : '#FFFFFF';
        const wipeStroke = nextSec.dark ? '#383A42' : '#DDD2CC';

        const diag = Math.hypot(w, h);
        const span = diag * 1.38;
        const count = 13;
        const puffR = Math.max(138, Math.min(w, h) * 0.215);
        const wipeCircles: Circle[] = [];

        for (let i = 0; i < count; i++) {
          const u = i / (count - 1) - 0.5;
          const along = u * span;
          const jitter = Math.sin(i * 2.3) * 18;
          const cx = geom.seamX + geom.tx * along + geom.nx * jitter;
          const cy = geom.seamY + geom.ty * along + geom.ny * jitter;
          addCloudPuffs(wipeCircles, cx, cy, puffR * (0.94 + 0.14 * Math.cos(i * 1.7)));
        }

        renderUnifiedClouds(ctx, wipeCircles, wipeFill, wipeStroke, 1);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="wipe-curtain-layer" aria-hidden="true" />;
}
