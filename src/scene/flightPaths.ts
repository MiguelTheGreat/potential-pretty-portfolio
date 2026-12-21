import * as THREE from 'three';
import { SECTIONS, type WipeDirection } from '../data/abigail';

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

// ============================================================================
// WEIGHTED SCROLL TIMELINE (Gives Career Globe & Follow-Cam leaps lush pacing!)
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
  cruiseT: number;    // 0..1 within cruise
  followT: number;    // 0..1 within Follow-Cam tracking shot
  wipeT: number;      // 0..1 within cloud wipe
  wipeDir: WipeDirection;
  hasFollowCam: boolean;
}

/**
 * Splits each section [0..1] into either 3 phases (Cruise -> Ghibli Wing-to-Wing Follow-Cam -> Lush Cloud Wipe)
 * or 2 phases (Cruise -> Lush Cloud Wipe) so transitions never feel abrupt or instant.
 */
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
    // Career Path (seg === 2) dedicates extra cruise space [0..0.56] for all 4 APAC globe eras!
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

  // Non-Follow-Cam section: Wide Sky Cruise [0..0.58] -> Lush Cloud Wipe [0.58..1.00]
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
  clipPath: string;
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
 * Shared pixel-exact wipe seam line used by BOTH the incoming section's clip-path
 * AND the 2D unified cloud curtain — guarantees ZERO peeking edges at every aspect ratio.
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
  const p3x = p2x - nx * big;
  const p3y = p2y - ny * big;
  const p4x = p1x - nx * big;
  const p4y = p1y - ny * big;

  const clipPath = `polygon(${p1x.toFixed(1)}px ${p1y.toFixed(1)}px, ${p2x.toFixed(1)}px ${p2y.toFixed(1)}px, ${p3x.toFixed(1)}px ${p3y.toFixed(1)}px, ${p4x.toFixed(1)}px ${p4y.toFixed(1)}px)`;

  return { seamX, seamY, tx, ty, nx, ny, clipPath };
}

// Wide sweeping Bezier cruise curves across the open sky (plane rides BEHIND text at z:10!)
function sampleWideSkyArc(
  secIdx: number,
  u: number,
  halfW: number,
  halfH: number
): { x: number; y: number; dx: number; dy: number } {
  const t = clamp(u, 0, 1);
  // Alternating sweeping sky arcs so the plane is ALWAYS actively journeying across the viewport!
  const arcs: [number, number, number, number, number, number][] = [
    // [x0, y0, cx, cy, x1, y1] in normalized halfW/halfH units
    [-0.78, 0.42, 0.05, 0.78, 0.72, 0.24],   // 0 Cover: sweeping left -> right high over title
    [0.74, 0.58, -0.05, 0.18, -0.70, -0.34], // 1 About: graceful arc right -> lower-left
    [0.10, 0.55, 0.58, 0.68, 0.76, -0.15],   // 2 Career Path: orbiting right over the 2.5D APAC Globe!
    [-0.70, -0.45, 0.02, 0.15, 0.72, 0.52],  // 3 Awards: soaring lower-left -> upper-right behind marquee
    [-0.72, 0.52, 0.10, -0.12, 0.74, 0.28],  // 4 Pantene: swooping across golden Bangkok sky
    [0.74, 0.56, -0.12, 0.66, -0.68, -0.20], // 5 Maggi Pasko: festive arc beneath parols
    [-0.72, 0.54, 0.08, 0.78, 0.72, 0.48],   // 6 Top Wins: soaring across upper sky above 2x2 checkerboard!
    [0.72, 0.48, -0.10, 0.12, -0.72, 0.38],  // 7 Speaking: starry charcoal night glide
    [-0.68, 0.48, 0.05, -0.24, 0.72, 0.42],  // 8 Mind: cartographic curve behind reports
    [-0.58, 0.52, 0.18, 0.68, 0.68, 0.32]    // 9 Connect: serene starry approach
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

function setBasisQuaternion(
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
 * Computes lively, plane-centric orthographic 2.5D poses across all 3 phases:
 * 1. Wide Sky Cruise (behind content at z:10, continuously advancing along Bezier arcs)
 * 2. Ghibli Wing-to-Wing Follow-Cam PoV (zooms in 1.0->1.38, locks on plane as world rushes past)
 * 3. Lush Pixel-Exact Cloud Wipe (plane rises to z:30 leading the 2D cloud curtain)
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

  // PHASE 1: WIDE SKY CRUISE (Continuously flying across open sky BEHIND content!)
  if (pb.phase === 'cruise') {
    const arc = sampleWideSkyArc(pb.seg, pb.cruiseT, halfW, halfH);
    const swayX = Math.sin(tSec * 0.9 + pb.seg) * 0.22 + pointerX * 0.32;
    const swayY = Math.cos(tSec * 1.25 + pb.seg) * 0.16 - pointerY * 0.22;

    _pos.set(arc.x + swayX, arc.y + swayY, 0);
    // Crisp top-down planform with subtle banking into the curve!
    const bankTilt = Math.sin(tSec * 1.1) * 0.16 + pointerX * 0.18;
    setBasisQuaternion(_quat, arc.dx, arc.dy, 0.12, -arc.dy * 0.06 * bankTilt, arc.dx * 0.06 * bankTilt, 1);

    return {
      pos: _pos,
      quat: _quat,
      scale: baseScale * 1.04,
      cameraZoom: 1.0,
      followIntensity: 0,
      followDirX: dirNorm.nx,
      followDirY: dirNorm.ny,
      isWiping: false
    };
  }

  // PHASE 2: GHIBLI WING-TO-WING FOLLOW-CAM PoV (Camera tracks & zooms onto the biplane!)
  if (pb.phase === 'follow') {
    const ft = pb.followT;
    const followEnv = Math.sin(ft * Math.PI); // Smooth bell curve peaking mid-tracking shot
    const endArc = sampleWideSkyArc(pb.seg, 1, halfW, halfH);

    // Pull plane smoothly into the heroic focal third as camera zooms in!
    const focalX = -dirNorm.nx * halfW * 0.14;
    const focalY = dirNorm.ny * halfH * 0.12;
    const blendIn = smoothstep(0, 0.35, ft);

    const rumbleX = Math.sin(tSec * 6.5) * 0.06 * followEnv;
    const rumbleY = Math.cos(tSec * 7.8) * 0.05 * followEnv;

    _pos.set(
      lerp(endArc.x, focalX, blendIn) + rumbleX,
      lerp(endArc.y, focalY, blendIn) + rumbleY,
      1.0
    );

    // Lock nose cleanly onto the exact upcoming wipe direction (nx, -ny) with exciting slight 3/4 wing bank!
    setBasisQuaternion(_quat, dirNorm.nx, -dirNorm.ny, 0.18 * followEnv, 0, 0.22 * followEnv, 1);

    return {
      pos: _pos,
      quat: _quat,
      scale: baseScale * (1.14 + followEnv * 0.22),
      cameraZoom: 1.0 + followEnv * 0.36,
      followIntensity: followEnv,
      followDirX: dirNorm.nx,
      followDirY: dirNorm.ny,
      isWiping: false
    };
  }

  // PHASE 3: LUSH PIXEL-EXACT CLOUD-CURTAIN WIPE (Plane rises to z:30 leading the clouds!)
  const geom = computeWipeGeometry(pb.wipeDir, pb.wipeT, viewW, viewH);
  const worldX = (geom.seamX / Math.max(1, viewW) - 0.5) * 2 * halfW;
  const worldY = (0.5 - geom.seamY / Math.max(1, viewH)) * 2 * halfH;

  const lead = 0.72;
  _pos.set(worldX + geom.nx * lead, worldY - geom.ny * lead, 2.2);
  setBasisQuaternion(_quat, geom.nx, -geom.ny, 0, 0, 0, 1);

  return {
    pos: _pos,
    quat: _quat,
    scale: baseScale * (1.28 + Math.sin(pb.wipeT * Math.PI) * 0.18),
    cameraZoom: 1.0,
    followIntensity: Math.sin(pb.wipeT * Math.PI) * 0.45,
    followDirX: geom.nx,
    followDirY: geom.ny,
    isWiping: true
  };
}
