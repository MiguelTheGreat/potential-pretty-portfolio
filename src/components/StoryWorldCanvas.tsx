import { useEffect, useRef } from 'react';
import { SECTIONS } from '../data/abigail';
import { flightStore, triggerBarrelRoll } from '../choreography/flightStore';
import {
  clamp,
  smoothstep,
  WIPE_START,
  computeWipeGeometry,
  sampleApacRoute
} from '../scene/flightPaths';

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
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10 + Math.random() * 0.3;
      const spd = 90 + Math.random() * 110;
      dropCharms.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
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

/**
 * Unified Flat 2D Storybook World + Live Contrails + Seamless Cloud-Curtain Wipe Canvas.
 * Zero 3D spheres, zero gradients — pure crisp illustrated flat vector shapes!
 */
export function StoryWorldCanvas() {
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

    // Click handler: click near the 2.5D plane -> barrel roll + star burst! Click open sky -> paper glider!
    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input')) return;

      const distToPlane = Math.hypot(
        e.clientX - flightStore.planeScreenX,
        e.clientY - flightStore.planeScreenY
      );
      if (distToPlane < 95) {
        triggerBarrelRoll();
        spawnPaperCharm(flightStore.planeScreenX, flightStore.planeScreenY, true);
      } else {
        spawnPaperCharm(e.clientX, e.clientY, false);
      }
    };
    window.addEventListener('click', onGlobalClick);

    const contrails: ContrailPuff[] = [];
    let emitAcc = 0;

    // Pre-seeded stars for dark charcoal sections (Speaking & Connect)
    const stars = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.85,
      r: 1.2 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2
    }));

    // Floating lotus petals for Bangkok (Section 4)
    const petals = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: -0.018 - Math.random() * 0.025,
      vy: 0.014 + Math.random() * 0.02,
      rot: Math.random() * Math.PI * 2,
      size: 5 + Math.random() * 4
    }));

    const addCloudPuffs = (list: Circle[], cx: number, cy: number, r: number) => {
      list.push(
        { x: cx - r * 0.62, y: cy + r * 0.10, r: r * 0.52 },
        { x: cx - r * 0.14, y: cy - r * 0.22, r: r * 0.64 },
        { x: cx + r * 0.42, y: cy - r * 0.06, r: r * 0.54 },
        { x: cx + r * 0.76, y: cy + r * 0.14, r: r * 0.40 },
        { x: cx + r * 0.08, y: cy + r * 0.16, r: r * 0.54 }
      );
    };

    // 2-pass unified flat cloud renderer (outer contour first, then solid flat fill erasing inner lines)
    const renderUnifiedClouds = (circles: Circle[], fill: string, stroke: string, alpha = 1) => {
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
    };

    const drawFourPointStar = (cx: number, cy: number, r: number, fill: string, stroke?: string) => {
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
    };

    // Draw a flat illustrated Filipino Pasko Parol star lantern (Section 5: Maggi Pasko)
    const drawParol = (cx: number, cy: number, r: number, sway: number, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.rotate(sway);

      // Hanging string from top
      ctx.strokeStyle = 'rgba(194, 57, 50, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.8);
      ctx.lineTo(0, -r);
      ctx.stroke();

      // Outer bamboo ring
      ctx.strokeStyle = '#d99a3c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
      ctx.stroke();

      // 5-point flat festive star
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

      // Inner center medallion
      ctx.fillStyle = '#c23932';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Twin festive paper tassels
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

    // Draw flat lived-in environmental storytelling per section (outer edges/horizons only -> 100% text clarity!)
    const drawSectionWorld = (p: number, tSec: number, dt: number) => {
      // 0: Cover — Gentle curling flat breeze ribbons in open sky
      const a0 = clamp(1 - Math.abs(p - 0) * 2.2, 0, 1);
      if (a0 > 0.02) {
        ctx.save();
        ctx.globalAlpha = a0 * 0.35;
        ctx.strokeStyle = '#c23932';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 9]);
        ctx.beginPath();
        ctx.moveTo(w * 0.08, h * 0.28 + Math.sin(tSec * 0.8) * 8);
        ctx.bezierCurveTo(w * 0.25, h * 0.14, w * 0.48, h * 0.22, w * 0.68, h * 0.18);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 2: Career Path — Illustrated Curved APAC Flight Route (Manila -> Bangkok -> Seoul -> Manila)
      const a2 = clamp(1 - Math.abs(p - 2) * 2.2, 0, 1);
      if (a2 > 0.02) {
        const segF = clamp((p - 2) / WIPE_START, 0, 1);
        ctx.save();
        ctx.globalAlpha = a2 * 0.82;
        ctx.strokeStyle = 'rgba(194, 57, 50, 0.36)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const pt = sampleApacRoute(i / 40);
          const px = pt.nx * w;
          const py = pt.ny * h;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // City pins along the APAC arc (light up as the 2.5D biplane passes!)
        const stops = [
          { u: 0.06, name: 'Manila' },
          { u: 0.38, name: 'Bangkok' },
          { u: 0.72, name: 'Seoul' },
          { u: 0.94, name: 'Manila' }
        ];
        for (const st of stops) {
          const pt = sampleApacRoute(st.u);
          const px = pt.nx * w;
          const py = pt.ny * h;
          const reached = segF >= st.u - 0.08;
          ctx.fillStyle = reached ? '#c23932' : '#fff6f0';
          ctx.strokeStyle = '#c23932';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, reached ? 6 : 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3: Awards — Subtle floating flat stars in margins
      const a3 = clamp(1 - Math.abs(p - 3) * 2.2, 0, 1);
      if (a3 > 0.02) {
        ctx.save();
        ctx.globalAlpha = a3 * 0.55;
        const pts = [
          [0.08, 0.24, 9],
          [0.90, 0.22, 11],
          [0.86, 0.44, 7],
          [0.10, 0.76, 8]
        ];
        for (const [nx, ny, r] of pts) {
          drawFourPointStar(nx * w, ny * h + Math.sin(tSec * 1.4 + nx * 10) * 6, r, '#c23932');
        }
        ctx.restore();
      }

      // 4: Pantene Bangkok — Flat golden Bangkok spire silhouettes + drifting lotus petals
      const a4 = clamp(1 - Math.abs(p - 4) * 2.2, 0, 1);
      if (a4 > 0.02) {
        ctx.save();
        ctx.globalAlpha = a4 * 0.28;
        ctx.fillStyle = '#c98834';
        // Subtle flat Thai spire silhouette tucked in lower-left edge
        const bx = w * 0.06;
        const by = h;
        ctx.beginPath();
        ctx.moveTo(bx - 28, by);
        ctx.lineTo(bx - 14, by - 46);
        ctx.lineTo(bx, by - 96);
        ctx.lineTo(bx + 14, by - 46);
        ctx.lineTo(bx + 28, by);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = a4 * 0.65;
        for (const pt of petals) {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rot += dt * 1.2;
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

      // 5: Maggi Pasko — Swaying flat Filipino Parol star lanterns along upper margins!
      const a5 = clamp(1 - Math.abs(p - 5) * 2.2, 0, 1);
      if (a5 > 0.02) {
        drawParol(w * 0.14, h * 0.13, 20, Math.sin(tSec * 1.2) * 0.08, a5 * 0.82);
        drawParol(w * 0.24, h * 0.09, 14, Math.cos(tSec * 1.4) * 0.10, a5 * 0.68);
        drawParol(w * 0.88, h * 0.86, 18, Math.sin(tSec * 1.1 + 1) * 0.07, a5 * 0.72);
      }

      // 7 & 9: Speaking & Connect (Dark Charcoal) — Crisp Flat Twinkling Stars, Crescent Moon & Runway Beacons!
      const aDark = Math.max(
        clamp(1 - Math.abs(p - 7) * 2.1, 0, 1),
        clamp(1 - Math.abs(p - 9) * 2.1, 0, 1)
      );
      if (aDark > 0.02) {
        ctx.save();
        for (const s of stars) {
          const tw = 0.35 + 0.65 * Math.sin(tSec * 2.1 + s.phase);
          ctx.fillStyle = `rgba(255, 246, 240, ${aDark * tw * 0.55})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp flat crescent moon tucked in upper-left/center-top margin
        ctx.globalAlpha = aDark * 0.85;
        const mx = w * 0.66;
        const my = h * 0.11;
        ctx.fillStyle = '#f8d79b';
        ctx.beginPath();
        ctx.arc(mx, my, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181a';
        ctx.beginPath();
        ctx.arc(mx + 6, my - 3, 13, 0, Math.PI * 2);
        ctx.fill();

        // Runway beacon dots on Final Connect section (p ~ 9)
        const a9 = clamp(1 - Math.abs(p - 9) * 2.2, 0, 1);
        if (a9 > 0.02) {
          const cx = w * 0.5;
          const baseY = h * 0.87;
          for (let i = 0; i < 5; i++) {
            const u = i / 4;
            const spread = 32 + u * 150;
            const ly = baseY + u * (h * 0.11);
            const pulse = 0.45 + 0.55 * Math.sin(tSec * 3.8 - i * 0.7);
            ctx.fillStyle = `rgba(248, 215, 155, ${a9 * pulse * 0.85})`;
            ctx.beginPath();
            ctx.arc(cx - spread, ly, 2.5 + u * 2.5, 0, Math.PI * 2);
            ctx.arc(cx + spread, ly, 2.5 + u * 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 8: Inside My Strategic Mind — Subtle cartographic compass arcs along margins
      const a8 = clamp(1 - Math.abs(p - 8) * 2.2, 0, 1);
      if (a8 > 0.02) {
        ctx.save();
        ctx.globalAlpha = a8 * 0.22;
        ctx.strokeStyle = '#c23932';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([5, 7]);
        ctx.beginPath();
        ctx.arc(w * 0.94, h * 0.12, 130, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w * 0.06, h * 0.88, 160, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    };

    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const tSec = now / 1000;
      ctx.clearRect(0, 0, w, h);

      const p = flightStore.progress;
      const maxSeg = SECTIONS.length - 2;
      const seg = clamp(Math.floor(p), 0, maxSeg);
      const frac = p >= SECTIONS.length - 1 ? 0 : p - seg;
      const isWiping = p < SECTIONS.length - 1 && frac > WIPE_START;
      const wipeT = isWiping ? smoothstep(WIPE_START, 1.0, frac) : 0;

      const curIdx = clamp(Math.round(p), 0, SECTIONS.length - 1);
      const sec = SECTIONS[curIdx];

      // 1. Lived-in flat 2D section world (margins/horizons/stars/APAC route)
      drawSectionWorld(p, tSec, dt);

      // 2. Live 2D flat contrail puffs streaming from the 2.5D biplane's real tail position!
      emitAcc += dt;
      const emitStep = isWiping ? 0.028 : 0.095;
      if (emitAcc >= emitStep && flightStore.tailScreenX > -100 && flightStore.tailScreenX < w + 100) {
        emitAcc = 0;
        contrails.push({
          x: flightStore.tailScreenX,
          y: flightStore.tailScreenY,
          r: isWiping ? 9 : 4.5,
          life: 1,
          dark: sec.dark
        });
      }

      for (let i = contrails.length - 1; i >= 0; i--) {
        const cf = contrails[i];
        cf.life -= dt * (isWiping ? 1.15 : 0.72);
        cf.r += dt * 11;
        if (cf.life <= 0) {
          contrails.splice(i, 1);
          continue;
        }
        ctx.fillStyle = cf.dark
          ? `rgba(255, 246, 240, ${cf.life * 0.42})`
          : `rgba(255, 255, 255, ${cf.life * 0.78})`;
        ctx.beginPath();
        ctx.arc(cf.x, cf.y, cf.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Playful click-dropped flat paper gliders & barrel-roll star bursts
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
          drawFourPointStar(0, 0, c.size * 0.75, c.color, '#181413');
        }
        ctx.restore();
      }

      // 4. Unified flat corner clouds hugging far bottom corners
      const cornerR = Math.min(w, h) * 0.105;
      const drift = Math.sin(tSec * 0.45) * 10;
      const cornerCircles: Circle[] = [];
      addCloudPuffs(cornerCircles, w * 0.02 + drift, h * 0.97, cornerR);
      addCloudPuffs(cornerCircles, w * 0.98 - drift, h * 0.96, cornerR * 1.05);
      renderUnifiedClouds(cornerCircles, sec.cloudFill, sec.cloudStroke, 0.96);

      // 5. PIXEL-EXACT UNIFIED 2D CLOUD-CURTAIN WIPE!
      // Locked mathematically onto computeWipeGeometry's seam line -> ZERO hard edges peek out!
      if (isWiping) {
        const geom = computeWipeGeometry(SECTIONS[seg].wipeOut, wipeT, w, h);
        const nextSec = SECTIONS[Math.min(seg + 1, SECTIONS.length - 1)];
        const wipeFill = nextSec.dark ? '#242529' : '#FFFFFF';
        const wipeStroke = nextSec.dark ? '#383A42' : '#DDD2CC';

        const diag = Math.hypot(w, h);
        const span = diag * 1.35;
        const count = 13;
        const puffR = Math.max(135, Math.min(w, h) * 0.21);
        const wipeCircles: Circle[] = [];

        for (let i = 0; i < count; i++) {
          const u = i / (count - 1) - 0.5; // -0.5 .. +0.5
          const along = u * span;
          const jitter = Math.sin(i * 2.3) * 18;
          const cx = geom.seamX + geom.tx * along + geom.nx * jitter;
          const cy = geom.seamY + geom.ty * along + geom.ny * jitter;
          addCloudPuffs(wipeCircles, cx, cy, puffR * (0.94 + 0.14 * Math.cos(i * 1.7)));
        }

        renderUnifiedClouds(wipeCircles, wipeFill, wipeStroke, 1);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('click', onGlobalClick);
    };
  }, []);

  return <canvas ref={canvasRef} className="flat-clouds-layer" aria-hidden="true" />;
}
