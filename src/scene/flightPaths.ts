import * as THREE from 'three';
import { SECTIONS, type WipeDirection } from '../data/abigail';

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const WIPE_START = 0.56;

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

/**
 * Constructs a mathematically symmetrical, gimbal-lock-free orientation where:
 *   local +X (nose)      -> forward
 *   local +Y (cockpit)   -> orthogonalized upHint
 *   local +Z (starboard) -> forward × upHint
 */
function setBasisQuaternion(out: THREE.Quaternion, fx: number, fy: number, fz: number, ux: number, uy: number, uz: number) {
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
 * Computes crisp orthographic 2.5D coordinates (in frustum half-extents halfW, halfH)
 * and symmetrical orientations for all 10 chapters and 9 directional screen-wipes.
 */
export function computePlanePose(
  progress: number,
  tSec: number,
  pointerX: number,
  pointerY: number,
  halfW: number,
  halfH: number
): PlanePose {
  const maxSeg = SECTIONS.length - 2; // 8
  const seg = clamp(Math.floor(progress), 0, maxSeg);
  const f = progress >= SECTIONS.length - 1 ? 0 : progress - seg;
  const isWiping = progress < SECTIONS.length - 1 && f > WIPE_START;
  const w = isWiping ? smoothstep(WIPE_START, 1.0, f) : 0;
  const wipeDir: WipeDirection = SECTIONS[seg].wipeOut;

  const baseScale = clamp(Math.min(halfW, halfH) * 0.122, 0.36, 0.60);

  if (!isWiping) {
    const curIdx = clamp(Math.round(progress), 0, SECTIONS.length - 1);
    const bobX = Math.sin(tSec * 0.9 + curIdx) * 0.11 + pointerX * 0.14;
    const bobY = Math.cos(tSec * 1.3 + curIdx) * 0.08 - pointerY * 0.10;

    // Corner-anchored open-sky parking positions (strictly clear of all text and viewport edges!)
    const rightX = halfW * 0.80;
    const topY = halfH * 0.72;
    const botY = -halfH * 0.72;

    switch (curIdx) {
      case 0: // Cover: Clean Front-3/4 Nose in upper-right
        _pos.set(rightX + bobX, topY + bobY, 0);
        setBasisQuaternion(_quat, -0.76, -0.06, 0.64, 0, 0.94, 0.34);
        break;
      case 1: // About: Crisp Top-Down Planform tucked cleanly in upper-right corner
        _pos.set(halfW * 0.82 + bobX, halfH * 0.68 + bobY, 0);
        setBasisQuaternion(_quat, -0.82, 0.57, 0, 0, 0, 1);
        break;
      case 2: // Career Path: Clean Level Side Profile in upper-right
        _pos.set(rightX + bobX, topY + bobY, 0);
        setBasisQuaternion(_quat, 1, 0.04, 0.16, 0, 0.94, 0.34);
        break;
      case 3: // Awards: Clean Rear-3/4 Chase View in lower-right
        _pos.set(rightX + bobX, botY + bobY, 0);
        setBasisQuaternion(_quat, 0.72, 0.22, -0.66, 0, 0.96, 0.26);
        break;
      case 4: // Pantene Spotlight: Crisp Top-Down Diagonal Bank in upper-right
        _pos.set(halfW * 0.82 + bobX, halfH * 0.68 + bobY, 0);
        setBasisQuaternion(_quat, 0.82, 0.57, 0, 0, 0, 1);
        break;
      case 5: // Maggi Pasko: Clean Front-3/4 Nose in upper-right
        _pos.set(rightX + bobX, topY + bobY, 0);
        setBasisQuaternion(_quat, -0.78, 0.04, 0.62, 0, 0.94, 0.34);
        break;
      case 6: // Top Wins: Clean Side Profile in upper-right
        _pos.set(rightX + bobX, topY + bobY, 0);
        setBasisQuaternion(_quat, 1, 0.02, 0.12, 0, 0.92, 0.38);
        break;
      case 7: // Speaking (Dark Charcoal): Crisp Top-Down Planform tucked cleanly in upper-right
        _pos.set(halfW * 0.82 + bobX, halfH * 0.68 + bobY, 0);
        setBasisQuaternion(_quat, -0.86, 0.50, 0, 0, 0, 1);
        break;
      case 8: // Inside My Strategic Mind: Clean 3/4 Nose in upper-right
        _pos.set(rightX + bobX, topY + bobY, 0);
        setBasisQuaternion(_quat, -0.76, -0.04, 0.65, 0, 0.94, 0.34);
        break;
      default: // Connect (Dark Charcoal): Gentle Level Glide in upper-right
        _pos.set(rightX + bobX, topY + bobY, 0);
        setBasisQuaternion(_quat, 0.95, 0.06, 0.30, 0, 0.94, 0.34);
        break;
    }

    return {
      pos: _pos,
      quat: _quat,
      scale: baseScale,
      isWiping: false,
      wipeSeg: seg,
      wipeDir,
      wipeT: 0
    };
  }

  // =========================================================================
  // SYMMETRICAL, LEVEL, ZERO-LOPSIDED ORTHOGRAPHIC 2.5D SWEEP TRANSITIONS!
  // =========================================================================
  const marginX = halfW + 2.8;
  const marginY = halfH + 2.6;
  const sweepScale = baseScale * (1.28 + Math.sin(w * Math.PI) * 0.22);

  if (wipeDir === 'ltr') {
    // Perfectly level Left -> Right sweep
    _pos.set(lerp(-marginX, marginX, w), 0, 2);
    setBasisQuaternion(_quat, 1, 0, 0, 0, 0.96, 0.28);
  } else if (wipeDir === 'rtl') {
    // Perfectly level Right -> Left sweep
    _pos.set(lerp(marginX, -marginX, w), 0, 2);
    setBasisQuaternion(_quat, -1, 0, 0, 0, 0.96, 0.28);
  } else if (wipeDir === 'btt') {
    // Perfectly symmetrical Top-Down vertical climb Bottom -> Top
    _pos.set(0, lerp(-marginY, marginY, w), 2);
    setBasisQuaternion(_quat, 0, 1, 0, 0, 0, 1);
  } else if (wipeDir === 'diag-tr-bl') {
    // Perfectly symmetrical Top-Down diagonal glide Top-Right -> Bottom-Left
    const x = lerp(marginX, -marginX, w);
    const y = lerp(marginY * 0.82, -marginY * 0.82, w);
    _pos.set(x, y, 2);
    setBasisQuaternion(_quat, -marginX, -marginY * 0.82, 0, 0, 0, 1);
  } else if (wipeDir === 'diag-tl-br') {
    // Perfectly symmetrical Top-Down diagonal glide Top-Left -> Bottom-Right
    const x = lerp(-marginX, marginX, w);
    const y = lerp(marginY * 0.82, -marginY * 0.82, w);
    _pos.set(x, y, 2);
    setBasisQuaternion(_quat, marginX, -marginY * 0.82, 0, 0, 0, 1);
  } else {
    // Perfectly symmetrical Top-Down diagonal climb Bottom-Left -> Top-Right
    const x = lerp(-marginX, marginX, w);
    const y = lerp(-marginY * 0.82, marginY * 0.82, w);
    _pos.set(x, y, 2);
    setBasisQuaternion(_quat, marginX, marginY * 0.82, 0, 0, 0, 1);
  }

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
