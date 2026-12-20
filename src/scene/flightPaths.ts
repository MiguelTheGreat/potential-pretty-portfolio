import * as THREE from 'three';
import { SECTIONS, type WipeDirection } from '../data/abigail';

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const WIPE_START = 0.56;

export interface WipeGeometry {
  seamX: number;     // Pixel X of wipe seam center
  seamY: number;     // Pixel Y of wipe seam center
  tx: number;        // Unit tangent vector along cloud wall (screen coords)
  ty: number;
  nx: number;        // Unit travel direction normal (screen coords)
  ny: number;
  clipPath: string;  // Exact pixel CSS polygon() locked to the cloud seam!
}

/**
 * Computes ONE shared pixel-exact wipe line used by BOTH the incoming section's
 * CSS clip-path AND the 2D cloud-curtain puffs—guaranteeing zero straight color
 * seam can EVER peek past the clouds at any screen aspect ratio.
 */
export function computeWipeGeometry(
  dir: WipeDirection,
  wipeT: number,
  w: number,
  h: number
): WipeGeometry {
  // Normalized travel vector (nx, ny) in screen pixel space (+X right, +Y down)
  let nx = 1;
  let ny = 0;
  if (dir === 'ltr') {
    nx = 1; ny = 0;
  } else if (dir === 'rtl') {
    nx = -1; ny = 0;
  } else if (dir === 'btt') {
    nx = 0; ny = -1;
  } else if (dir === 'diag-tr-bl') {
    const len = Math.hypot(w, h);
    nx = -w / len; ny = h / len;
  } else if (dir === 'diag-tl-br') {
    const len = Math.hypot(w, h);
    nx = w / len; ny = h / len;
  } else {
    // diag-bl-tr
    const len = Math.hypot(w, h);
    nx = w / len; ny = -h / len;
  }

  // Perpendicular tangent along the cloud curtain
  const tx = -ny;
  const ty = nx;

  // Project the 4 viewport corners onto (nx, ny) to find exact entry/exit distances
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

  // Pad entry/exit by cloud curtain radius so clouds fully enter from off-screen and exit cleanly!
  const pad = Math.max(w, h) * 0.22;
  const s = lerp(minProj - pad, maxProj + pad, wipeT);

  // Seam center point on the line x*nx + y*ny = s, centered along viewport projection
  const centerProjT = (w * 0.5) * tx + (h * 0.5) * ty;
  const seamX = s * nx + centerProjT * tx;
  const seamY = s * ny + centerProjT * ty;

  // Build huge half-plane polygon covering everything BEHIND the seam line (x*nx + y*ny <= s)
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

/**
 * Evaluates a point along the illustrated APAC route curve (Manila -> Bangkok -> Seoul -> Manila)
 * in normalized viewport coordinates (0..1, 0..1) so BOTH the 2D drawn route map AND the
 * 2.5D biplane stay 100% locked onto the exact same curve!
 */
export function sampleApacRoute(u: number): { nx: number; ny: number; dx: number; dy: number } {
  const t = clamp(u, 0, 1);
  // Smooth cubic curve across upper-right / lower-right margin & bottom arc
  const p0 = { x: 0.14, y: 0.86 }; // Manila (start)
  const p1 = { x: 0.44, y: 0.94 }; // Bangkok
  const p2 = { x: 0.74, y: 0.78 }; // Seoul
  const p3 = { x: 0.90, y: 0.18 }; // Manila (return)
  const inv = 1 - t;
  const nx =
    inv * inv * inv * p0.x +
    3 * inv * inv * t * p1.x +
    3 * inv * t * t * p2.x +
    t * t * t * p3.x;
  const ny =
    inv * inv * inv * p0.y +
    3 * inv * inv * t * p1.y +
    3 * inv * t * t * p2.y +
    t * t * t * p3.y;
  const dx =
    3 * inv * inv * (p1.x - p0.x) +
    6 * inv * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);
  const dy =
    3 * inv * inv * (p1.y - p0.y) +
    6 * inv * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);
  return { nx, ny, dx, dy };
}

export interface PlanePose {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
  scale: number;
  isWiping: boolean;
  wipeSeg: number;
  wipeDir: WipeDirection;
  wipeT: number;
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
 * Computes lively, sleek, non-lopsided orthographic 2.5D plane poses across all 10 chapters
 * and pixel-exact synchronized transitions!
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
  const maxSeg = SECTIONS.length - 2; // 8
  const seg = clamp(Math.floor(progress), 0, maxSeg);
  const f = progress >= SECTIONS.length - 1 ? 0 : progress - seg;
  const isWiping = progress < SECTIONS.length - 1 && f > WIPE_START;
  const w = isWiping ? smoothstep(WIPE_START, 1.0, f) : 0;
  const wipeDir: WipeDirection = SECTIONS[seg].wipeOut;

  const baseScale = clamp(Math.min(halfW, halfH) * 0.125, 0.36, 0.62);

  if (!isWiping) {
    const curIdx = clamp(Math.round(progress), 0, SECTIONS.length - 1);
    const bobX = Math.sin(tSec * 0.95 + curIdx) * 0.28 + pointerX * 0.36;
    const bobY = Math.cos(tSec * 1.35 + curIdx) * 0.16 - pointerY * 0.24;

    const rightX = halfW * 0.78;
    const topY = halfH * 0.68;
    const botY = -halfH * 0.68;

    switch (curIdx) {
      case 0: {
        // Cover: Lively wide graceful figure-8 glide across upper-right sky, banking toward cursor!
        const patrolX = halfW * 0.68 + Math.sin(tSec * 0.65) * (halfW * 0.14) + pointerX * 0.45;
        const patrolY = halfH * 0.64 + Math.sin(tSec * 1.3) * 0.24 - pointerY * 0.3;
        _pos.set(patrolX, patrolY, 0);
        setBasisQuaternion(_quat, -0.76 + pointerX * 0.14, -0.06 - pointerY * 0.12, 0.64, 0, 0.94, 0.34);
        break;
      }
      case 1: {
        // About: Crisp Top-Down Planform cruising above the right sky
        _pos.set(halfW * 0.80 + bobX * 0.6, halfH * 0.66 + bobY * 0.6, 0);
        setBasisQuaternion(_quat, -0.82, 0.57, 0, 0, 0, 1);
        break;
      }
      case 2: {
        // Career Path: ACTIVELY FLIES ALONG THE ILLUSTRATED APAC ROUTE (Manila -> Bangkok -> Seoul -> Manila)!
        const routeU = clamp(f / WIPE_START, 0.04, 0.96);
        const pt = sampleApacRoute(routeU);
        const wx = (pt.nx - 0.5) * 2 * halfW;
        const wy = (0.5 - pt.ny) * 2 * halfH;
        _pos.set(wx, wy, 1);
        setBasisQuaternion(_quat, pt.dx * viewW, -pt.dy * viewH, 0, 0, 0, 1);
        break;
      }
      case 3: {
        // Awards: Clean Rear-3/4 Chase View gliding across lower-right sky
        _pos.set(rightX + bobX * 0.6, botY + bobY * 0.6, 0);
        setBasisQuaternion(_quat, 0.74, 0.20, -0.64, 0, 0.96, 0.26);
        break;
      }
      case 4: {
        // Pantene Bangkok: Crisp Top-Down Diagonal Bank over golden-hour sky
        _pos.set(halfW * 0.80 + bobX * 0.6, halfH * 0.66 + bobY * 0.6, 0);
        setBasisQuaternion(_quat, 0.82, 0.57, 0, 0, 0, 1);
        break;
      }
      case 5: {
        // Maggi Pasko: Graceful Front-3/4 celebratory arc in upper-right festive sky
        _pos.set(rightX + bobX * 0.7, topY + bobY * 0.6, 0);
        setBasisQuaternion(_quat, -0.78, 0.06, 0.62, 0, 0.94, 0.34);
        break;
      }
      case 6: {
        // Top Wins: Sleek top-down horizontal patrol cruising smoothly right
        _pos.set(halfW * 0.78 + Math.sin(tSec * 0.7) * 0.45, halfH * 0.68 + bobY * 0.5, 0);
        setBasisQuaternion(_quat, 0.96, 0.26, 0, 0, 0, 1);
        break;
      }
      case 7: {
        // Speaking (Deep Charcoal Starry Night): Crisp Top-Down Planform gliding through stars
        _pos.set(halfW * 0.80 + bobX * 0.6, halfH * 0.66 + bobY * 0.6, 0);
        setBasisQuaternion(_quat, -0.86, 0.50, 0, 0, 0, 1);
        break;
      }
      case 8: {
        // Inside My Strategic Mind: Clean 3/4 Nose banking gently above cartographic curves
        _pos.set(rightX + bobX * 0.6, topY + bobY * 0.6, 0);
        setBasisQuaternion(_quat, -0.76, -0.04, 0.65, 0, 0.94, 0.34);
        break;
      }
      default: {
        // Connect (Starry Runway): Gentle Level Glide toward the horizon beacons
        _pos.set(halfW * 0.76 + bobX * 0.6, halfH * 0.66 + bobY * 0.6, 0);
        setBasisQuaternion(_quat, 0.88, 0.14, 0.45, 0, 0.94, 0.34);
        break;
      }
    }

    return {
      pos: _pos,
      quat: _quat,
      scale: curIdx === 2 ? baseScale * 0.92 : baseScale,
      isWiping: false,
      wipeSeg: seg,
      wipeDir,
      wipeT: 0
    };
  }

  // =========================================================================
  // PIXEL-EXACT SYNCHRONIZED SWEEP TRANSITIONS (LOCKED TO CLOUD CURTAIN!)
  // Uses crisp, sleek TOP-DOWN PLANFORM for all sweeps so the wingspan ALWAYS
  // looks wide, graceful, and unmistakably iconic (zero stubby side foreshortening!)
  // =========================================================================
  const geom = computeWipeGeometry(wipeDir, w, viewW, viewH);
  // Convert seam pixel position -> orthographic world coordinates
  const worldX = ((geom.seamX / Math.max(1, viewW)) - 0.5) * 2 * halfW;
  const worldY = (0.5 - (geom.seamY / Math.max(1, viewH))) * 2 * halfH;

  // Position the plane slightly ahead of the cloud curtain center so it leads the sweep!
  const lead = 0.65;
  _pos.set(worldX + geom.nx * lead, worldY - geom.ny * lead, 2);

  // Orient cleanly along exact 2D flight direction (nx, -ny) in crisp top-down planform!
  setBasisQuaternion(_quat, geom.nx, -geom.ny, 0, 0, 0, 1);

  const sweepScale = baseScale * (1.28 + Math.sin(w * Math.PI) * 0.18);

  return {
    pos: _pos,
    quat: _quat,
    scale: sweepScale,
    isWiping: true,
    wipeSeg: seg,
    wipeDir,
    wipeT: w
  };
}
