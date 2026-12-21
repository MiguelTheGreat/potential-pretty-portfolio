import * as THREE from 'three';
import { SECTIONS, type WipeDirection } from '../data/abigail';

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

// ============================================================================
// WEIGHTED SCROLL TIMELINE
// ============================================================================
const CUM_WEIGHTS: number[] = [];
let TOTAL_WEIGHT = 0;
{
  let acc = 0;
  for (let i = 0; i < SECTIONS.length - 1; i++) {
    CUM_WEIGHTS.push(acc);
    acc += SECTIONS[i].scrollWeight;
  }
  CUM_WEIGHTS.push(acc);
  TOTAL_WEIGHT = acc;
}

export function scrollFracToProgress(scrollFrac: number): number {
  const targetW = clamp(scrollFrac, 0, 1) * TOTAL_WEIGHT;
  for (let i = 0; i < SECTIONS.length - 1; i++) {
    const w0 = CUM_WEIGHTS[i];
    const w1 = CUM_WEIGHTS[i + 1];
    if (targetW <= w1 || i === SECTIONS.length - 2) {
      const local = (targetW - w0) / Math.max(0.0001, w1 - w0);
      return i + clamp(local, 0, 1);
    }
  }
  return SECTIONS.length - 1;
}

export function progressToScrollFrac(progress: number): number {
  const p = clamp(progress, 0, SECTIONS.length - 1);
  const seg = clamp(Math.floor(p), 0, SECTIONS.length - 2);
  const frac = p - seg;
  const w = lerp(CUM_WEIGHTS[seg], CUM_WEIGHTS[seg + 1], frac);
  return w / TOTAL_WEIGHT;
}

export interface PhaseBreakdown {
  seg: number;
  f: number;
  phase: 'cruise' | 'follow' | 'wipe';
  cruiseT: number;
  followT: number;
  wipeT: number;
  wipeDir: WipeDirection;
  hasFollowCam: boolean;
}

export function getPhaseBreakdown(progress: number): PhaseBreakdown {
  const maxSeg = SECTIONS.length - 2; // 8
  const seg = clamp(Math.floor(progress), 0, maxSeg);
  const f = progress >= SECTIONS.length - 1 ? 0 : progress - seg;
  const meta = SECTIONS[seg];

  if (progress >= SECTIONS.length - 1) {
    return {
      seg: SECTIONS.length - 1,
      f: 0,
      phase: 'cruise',
      cruiseT: 0.5,
      followT: 0,
      wipeT: 0,
      wipeDir: 'ltr',
      hasFollowCam: false
    };
  }

  if (meta.followCam) {
    const followStart = seg === 2 ? 0.56 : 0.42;
    const wipeStart = seg === 2 ? 0.74 : 0.66;

    if (f < followStart) {
      return {
        seg,
        f,
        phase: 'cruise',
        cruiseT: f / followStart,
        followT: 0,
        wipeT: 0,
        wipeDir: meta.wipeOut,
        hasFollowCam: true
      };
    }
    if (f < wipeStart) {
      return {
        seg,
        f,
        phase: 'follow',
        cruiseT: 1,
        followT: (f - followStart) / (wipeStart - followStart),
        wipeT: 0,
        wipeDir: meta.wipeOut,
        hasFollowCam: true
      };
    }
    return {
      seg,
      f,
      phase: 'wipe',
      cruiseT: 1,
      followT: 1,
      wipeT: smoothstep(wipeStart, 1.0, f),
      wipeDir: meta.wipeOut,
      hasFollowCam: true
    };
  }

  const wipeStart = 0.58;
  if (f < wipeStart) {
    return {
      seg,
      f,
      phase: 'cruise',
      cruiseT: f / wipeStart,
      followT: 0,
      wipeT: 0,
      wipeDir: meta.wipeOut,
      hasFollowCam: false
    };
  }
  return {
    seg,
    f,
    phase: 'wipe',
    cruiseT: 1,
    followT: 0,
    wipeT: smoothstep(wipeStart, 1.0, f),
    wipeDir: meta.wipeOut,
    hasFollowCam: false
  };
}

export interface WipeGeometry {
  seamX: number;
  seamY: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
  incomingClipPath: string; // Half-plane BEHIND cloud wall (incoming scene & backdrop)
  outgoingClipPath: string; // Complementary half-plane AHEAD of cloud wall (outgoing scene — ZERO overlap!)
}

export function getDirectionNormal(dir: WipeDirection, w: number, h: number): { nx: number; ny: number } {
  if (dir === 'ltr') return { nx: 1, ny: 0 };
  if (dir === 'rtl') return { nx: -1, ny: 0 };
  if (dir === 'btt') return { nx: 0, ny: -1 };
  const len = Math.max(1, Math.hypot(w, h));
  if (dir === 'diag-tr-bl') return { nx: -w / len, ny: h / len };
  if (dir === 'diag-tl-br') return { nx: w / len, ny: h / len };
  return { nx: w / len, ny: -h / len };
}

/**
 * Shared pixel-exact wipe seam line returning BOTH complementary half-planes
 * so outgoing transparent text and incoming transparent text NEVER overlap on any pixel!
 */
export function computeWipeGeometry(
  dir: WipeDirection,
  wipeT: number,
  w: number,
  h: number
): WipeGeometry {
  const { nx, ny } = getDirectionNormal(dir, w, h);
  const tx = -ny;
  const ty = nx;

  const corners = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h]
  ];
  let minProj = Infinity;
  let maxProj = -Infinity;
  for (const [cx, cy] of corners) {
    const pr = cx * nx + cy * ny;
    if (pr < minProj) minProj = pr;
    if (pr > maxProj) maxProj = pr;
  }

  const pad = Math.max(w, h) * 0.24;
  const s = lerp(minProj - pad, maxProj + pad, wipeT);

  const centerProjT = w * 0.5 * tx + h * 0.5 * ty;
  const seamX = s * nx + centerProjT * tx;
  const seamY = s * ny + centerProjT * ty;

  const big = Math.hypot(w, h) * 2.2;
  const p1x = seamX - tx * big;
  const p1y = seamY - ty * big;
  const p2x = seamX + tx * big;
  const p2y = seamY + ty * big;

  // Incoming half-plane: BEHIND seam (-nx, -ny)
  const in3x = p2x - nx * big;
  const in3y = p2y - ny * big;
  const in4x = p1x - nx * big;
  const in4y = p1y - ny * big;
  const incomingClipPath = `polygon(${p1x.toFixed(1)}px ${p1y.toFixed(1)}px, ${p2x.toFixed(1)}px ${p2y.toFixed(1)}px, ${in3x.toFixed(1)}px ${in3y.toFixed(1)}px, ${in4x.toFixed(1)}px ${in4y.toFixed(1)}px)`;

  // Outgoing half-plane: AHEAD of seam (+nx, +ny)
  const out3x = p2x + nx * big;
  const out3y = p2y + ny * big;
  const out4x = p1x + nx * big;
  const out4y = p1y + ny * big;
  const outgoingClipPath = `polygon(${p1x.toFixed(1)}px ${p1y.toFixed(1)}px, ${p2x.toFixed(1)}px ${p2y.toFixed(1)}px, ${out3x.toFixed(1)}px ${out3y.toFixed(1)}px, ${out4x.toFixed(1)}px ${out4y.toFixed(1)}px)`;

  return { seamX, seamY, tx, ty, nx, ny, incomingClipPath, outgoingClipPath };
}

/**
 * Wide sweeping Bezier sky arcs intentionally aligned so EVERY section's cruise endpoint
 * sits naturally on the launch side of its upcoming wipe direction -> ZERO corner magneting!
 */
function sampleWideSkyArc(
  secIdx: number,
  u: number,
  halfW: number,
  halfH: number
): { x: number; y: number; dx: number; dy: number } {
  const t = clamp(u, 0, 1);
  // [x0, y0, cx, cy, x1, y1] in normalized halfW/halfH units
  const arcs: [number, number, number, number, number, number][] = [
    // 0 Cover (wipeOut: ltr -> cruises cleanly across high open sky left-to-center!)
    [-0.86, 0.72, -0.58, 0.78, -0.36, 0.64],
    // 1 About (wipeOut: rtl -> cruises across high open sky right-to-center!)
    [0.86, 0.74, 0.56, 0.78, 0.34, 0.64],
    // 2 Career Path (tiny plane hops on APAC globe during cruise; exits cleanly upward!)
    [0.44, -0.14, 0.40, 0.02, 0.34, 0.14],
    // 3 Awards (wipeOut: diag-tr-bl -> cruises high above the marquee!)
    [-0.58, 0.74, 0.12, 0.80, 0.42, 0.64],
    // 4 Pantene (wipeOut: ltr -> cruises cleanly in high upper-left open sky!)
    [-0.84, 0.70, -0.58, 0.74, -0.36, 0.66],
    // 5 Maggi (wipeOut: diag-tl-br -> cruises high in upper sky beneath parols!)
    [0.64, 0.70, -0.06, 0.76, -0.40, 0.62],
    // 6 Top Wins (wipeOut: btt -> cruises cleanly in wide-open upper-right sky above card 02!)
    [0.68, 0.66, 0.44, 0.70, 0.24, 0.64],
    // 7 Speaking (wipeOut: rtl -> cruises through starry upper-right sky!)
    [0.82, 0.74, 0.54, 0.80, 0.34, 0.66],
    // 8 Mind (wipeOut: diag-bl-tr -> cruises cleanly along lower-left open margin!)
    [0.54, -0.78, -0.08, -0.82, -0.42, -0.66],
    // 9 Connect (final serene glide across starry upper sky)
    [-0.64, 0.72, 0.08, 0.80, 0.68, 0.62]
  ];
  const [x0, y0, cx, cy, x1, y1] = arcs[clamp(secIdx, 0, arcs.length - 1)];
  const inv = 1 - t;
  const x = (inv * inv * x0 + 2 * inv * t * cx + t * t * x1) * halfW;
  const y = (inv * inv * y0 + 2 * inv * t * cy + t * t * y1) * halfH;
  const dx = (2 * inv * (cx - x0) + 2 * t * (x1 - cx)) * halfW;
  const dy = (2 * inv * (cy - y0) + 2 * t * (y1 - cy)) * halfH;
  return { x, y, dx, dy };
}

export interface PlanePose {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: number;
  cameraZoom: number;
  followIntensity: number;
  followDirX: number;
  followDirY: number;
  isWiping: boolean;
}

const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _fwd = new THREE.Vector3();
const _upHint = new THREE.Vector3();
const _right = new THREE.Vector3();
const _trueUp = new THREE.Vector3();
const _mat = new THREE.Matrix4();

export function setBasisQuaternion(
  out: THREE.Quaternion,
  fx: number,
  fy: number,
  fz: number,
  ux: number,
  uy: number,
  uz: number
) {
  _fwd.set(fx, fy, fz).normalize();
  _upHint.set(ux, uy, uz).normalize();
  _right.crossVectors(_fwd, _upHint);
  if (_right.lengthSq() < 1e-5) {
    _right.set(1, 0, 0);
  } else {
    _right.normalize();
  }
  _trueUp.crossVectors(_right, _fwd).normalize();
  _mat.makeBasis(_fwd, _trueUp, _right);
  out.setFromRotationMatrix(_mat);
}

/**
 * C0-CONTINUOUS ZERO-SNAP FLIGHT ENGINE:
 *   pos(followT=0) === pos(cruiseT=1)
 *   pos(wipeT=0)   === pos(followT=1) (or pos(cruiseT=1) when no Follow-Cam)
 *   wipe surges straight FORWARD along (nx, -ny) to exit the far edge — ZERO corner magneting!
 */
export function computePlanePose(
  progress: number,
  tSec: number,
  pointerX: number,
  pointerY: number,
  halfW: number,
  halfH: number,
  viewW: number,
  viewH: number
): PlanePose {
  const pb = getPhaseBreakdown(progress);
  const baseScale = clamp(Math.min(halfW, halfH) * 0.135, 0.40, 0.68);
  const dirNorm = getDirectionNormal(pb.wipeDir, viewW, viewH);
  // World-space unit travel vector (+Y is up in Three.js, so invert screen ny!)
  const wNx = dirNorm.nx;
  const wNy = -dirNorm.ny;

  const endArc = sampleWideSkyArc(pb.seg, 1, halfW, halfH);
  // Distance forward traveled during Follow-Cam PoV before the wipe begins
  const followAdvance = Math.min(halfW, halfH) * 0.42;
  const followEndX = endArc.x + wNx * followAdvance;
  const followEndY = endArc.y + wNy * followAdvance;

  // PHASE 1: WIDE SKY CRUISE
  if (pb.phase === 'cruise') {
    const arc = sampleWideSkyArc(pb.seg, pb.cruiseT, halfW, halfH);
    const swayFade = 1 - smoothstep(0.75, 1.0, pb.cruiseT);
    const swayX = (Math.sin(tSec * 0.9 + pb.seg) * 0.20 + pointerX * 0.28) * swayFade;
    const swayY = (Math.cos(tSec * 1.25 + pb.seg) * 0.14 - pointerY * 0.20) * swayFade;

    _pos.set(arc.x + swayX, arc.y + swayY, 0);

    // Smoothly align nose toward upcoming wipe direction in final 25% of cruise so turn is silky!
    const alignT = smoothstep(0.72, 1.0, pb.cruiseT);
    const lenArc = Math.max(0.001, Math.hypot(arc.dx, arc.dy));
    const fx = lerp(arc.dx / lenArc, wNx, alignT);
    const fy = lerp(arc.dy / lenArc, wNy, alignT);
    setBasisQuaternion(_quat, fx, fy, 0.08, 0, 0, 1);

    return {
      pos: _pos,
      quat: _quat,
      scale: baseScale,
      cameraZoom: 1.0,
      followIntensity: 0,
      followDirX: dirNorm.nx,
      followDirY: dirNorm.ny,
      isWiping: false
    };
  }

  // PHASE 2: GHIBLI WING-TO-WING FOLLOW-CAM PoV (Continuous forward glide from exact cruise endpoint!)
  if (pb.phase === 'follow') {
    const ft = pb.followT;
    const followEnv = Math.sin(ft * Math.PI);
    const rumbleX = Math.sin(tSec * 6.5) * 0.05 * followEnv;
    const rumbleY = Math.cos(tSec * 7.8) * 0.04 * followEnv;

    _pos.set(
      lerp(endArc.x, followEndX, ft) + rumbleX,
      lerp(endArc.y, followEndY, ft) + rumbleY,
      1.0
    );

    setBasisQuaternion(_quat, wNx, wNy, 0.14 * followEnv, 0, 0.18 * followEnv, 1);

    return {
      pos: _pos,
      quat: _quat,
      scale: baseScale * (1.06 + followEnv * 0.22),
      cameraZoom: 1.0 + followEnv * 0.34,
      followIntensity: followEnv,
      followDirX: dirNorm.nx,
      followDirY: dirNorm.ny,
      isWiping: false
    };
  }

  // PHASE 3: CONTINUOUS FORWARD SURGE WIPE (Starts from exact current spot — ZERO backward snap!)
  const startX = pb.hasFollowCam ? followEndX : endArc.x;
  const startY = pb.hasFollowCam ? followEndY : endArc.y;

  // Surge straight forward along (wNx, wNy) past the far edge of the viewport!
  const exitDist = Math.hypot(halfW, halfH) * 1.48;
  const exitX = startX + wNx * exitDist;
  const exitY = startY + wNy * exitDist;

  _pos.set(
    lerp(startX, exitX, pb.wipeT),
    lerp(startY, exitY, pb.wipeT),
    2.2
  );
  setBasisQuaternion(_quat, wNx, wNy, 0, 0, 0, 1);

  return {
    pos: _pos,
    quat: _quat,
    scale: baseScale * (1.14 + Math.sin(pb.wipeT * Math.PI) * 0.18),
    cameraZoom: 1.0,
    followIntensity: Math.sin(pb.wipeT * Math.PI) * 0.45,
    followDirX: dirNorm.nx,
    followDirY: dirNorm.ny,
    isWiping: true
  };
}
