import * as THREE from 'three';
import { CHAPTERS, type SkyPalette } from '../data/abigail';

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function lerpRGB(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function sampleSkyPalette(progress: number): SkyPalette {
  const maxSeg = CHAPTERS.length - 2;
  const idx = clamp(Math.floor(progress), 0, maxSeg);
  const frac = clamp(progress - idx, 0, 1);
  const blend = smoothstep(0.56, 0.98, frac);
  const A = CHAPTERS[idx].palette;
  const B = CHAPTERS[Math.min(idx + 1, CHAPTERS.length - 1)].palette;
  return {
    top: lerpRGB(A.top, B.top, blend),
    mid: lerpRGB(A.mid, B.mid, blend),
    low: lerpRGB(A.low, B.low, blend),
    horizon: lerpRGB(A.horizon, B.horizon, blend),
    cloudLit: lerpRGB(A.cloudLit, B.cloudLit, blend),
    cloudShade: lerpRGB(A.cloudShade, B.cloudShade, blend),
    sun: lerpRGB(A.sun, B.sun, blend),
    dark: progress > 4.55
  };
}

export interface FlightKinematics {
  planePos: THREE.Vector3;
  planeRot: THREE.Euler;
  planeScale: number;
  camPos: THREE.Vector3;
  camLookAt: THREE.Vector3;
  isWiping: boolean;
  wipeSeg: number; // 0..6
  wipeT: number;   // 0..1
}

export const WIPE_START = 0.56;

// Reusable vectors so zero garbage is allocated per frame
const _planePos = new THREE.Vector3();
const _planeRot = new THREE.Euler();
const _camPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();

/**
 * Computes rich multi-angle 3D plane + camera choreography across all 8 chapters (0..7).
 * Every chapter showcases a DISTINCT 3D angle of the biplane (front 3/4, top-down planform,
 * rear chase-cam, belly-up low flyover, 360° orbital tour, wingtip close-up, aurora banking, sunset approach)
 * and every transition triggers a DIFFERENT directional screen-clearing maneuver!
 */
export function computeFlightKinematics(
  progress: number,
  tSec: number,
  pointerX: number,
  pointerY: number,
  velocity: number
): FlightKinematics {
  const maxSeg = CHAPTERS.length - 2; // 6
  const seg = clamp(Math.floor(progress), 0, maxSeg);
  const f = progress >= CHAPTERS.length - 1 ? 0 : progress - seg;
  const isWiping = progress < CHAPTERS.length - 1 && f > WIPE_START;
  const w = isWiping ? smoothstep(WIPE_START, 1.0, f) : 0;

  // Reading plateau chapter poses (distinct camera angles & plane attitudes!)
  const curIdx = clamp(Math.round(progress), 0, CHAPTERS.length - 1);

  if (!isWiping) {
    const gentleBobY = Math.sin(tSec * 1.4 + curIdx) * 0.18;
    const gentleBobX = Math.cos(tSec * 0.9 + curIdx) * 0.22;
    const bank = Math.sin(tSec * 1.1) * 0.14 + pointerX * 0.22;
    const pitchVel = clamp(velocity * 0.18, -0.35, 0.35);

    switch (curIdx) {
      case 0: {
        // Stop 0 (Manila Departure): HERO FRONT-3/4 NOSE VIEW soaring cleanly in upper-right corner
        _planePos.set(5.2 + gentleBobX + pointerX * 0.35, 2.55 + gentleBobY - pointerY * 0.25, 1.1);
        _planeRot.set(0.14 + pitchVel, -0.78 + pointerX * 0.18, -0.22 + bank);
        _camPos.set(0, 0, 12.6);
        _camLookAt.set(0, 0, 0);
        break;
      }
      case 1: {
        // Stop 1 (About Abby): TOP-DOWN BIRD'S-EYE PLANFORM VIEW in right open sky!
        _planePos.set(4.5 + gentleBobX, 0.3 + gentleBobY, 1.2);
        _planeRot.set(1.28 + pointerY * 0.15, -0.25 + Math.sin(tSec * 0.7) * 0.12, -0.58 + bank * 0.6);
        _camPos.set(0, 0.6, 12.4);
        _camLookAt.set(0, 0, 0);
        break;
      }
      case 2: {
        // Stop 2 (APAC Path): REAR TAIL CHASE-CAM VIEW climbing cleanly in right open sky
        _planePos.set(4.8 + gentleBobX, 0.4 + gentleBobY, 1.4);
        _planeRot.set(-0.22 + pitchVel, 2.48 + pointerX * 0.22, 0.24 - bank * 0.8);
        _camPos.set(0, 0.2, 12.5);
        _camLookAt.set(0, 0, 0);
        break;
      }
      case 3: {
        // Stop 3 (Bangkok Pantene): LOW-ANGLE BELLY-UP FLYOVER banking cleanly in upper-right sky
        _planePos.set(5.0 + gentleBobX, 2.75 + gentleBobY, 1.0);
        _planeRot.set(-0.58 - pointerY * 0.15, -2.42 + pointerX * 0.16, -0.34 + bank);
        _camPos.set(0, -0.2, 12.6);
        _camLookAt.set(0, 0.1, 0);
        break;
      }
      case 4: {
        // Stop 4 (Flagship Wins): 360° ORBITAL TOUR cleanly in upper-right open sky (zero nav overlap!)
        const orbitAngle = tSec * 0.58 + f * Math.PI * 2.2;
        _planePos.set(5.1 + gentleBobX * 0.5, 2.45 + gentleBobY * 0.5, 1.1);
        _planeRot.set(0.28 + Math.sin(orbitAngle * 0.5) * 0.26, orbitAngle, Math.sin(orbitAngle) * 0.24);
        _camPos.set(0, 0.1, 12.6);
        _camLookAt.set(0, 0.1, 0);
        break;
      }
      case 5: {
        // Stop 5 (Speaking): WINGTIP & COCKPIT CLOSE-UP in upper-left/right open sky clear of text
        _planePos.set(4.8 + gentleBobX, 2.65 + gentleBobY, 1.6);
        _planeRot.set(0.24 + pitchVel, -0.46 + pointerX * 0.18, -0.22 + bank);
        _camPos.set(0, 0, 12.4);
        _camLookAt.set(0, 0, 0);
        break;
      }
      case 6: {
        // Stop 6 (Strategic Mind & Simulator): HIGH-ALTITUDE OVERHEAD AURORA BANKING cleanly in upper-left
        _planePos.set(-5.3 + gentleBobX, 2.85 + gentleBobY, 0.8);
        _planeRot.set(0.75 + Math.sin(tSec * 0.8) * 0.12, 0.85 + pointerX * 0.2, 0.32 + bank);
        _camPos.set(0, 0, 12.6);
        _camLookAt.set(0, 0, 0);
        break;
      }
      default: {
        // Stop 7 (Next Horizon): HERO SUNSET RUNWAY APPROACH cleanly in upper-right sunset
        _planePos.set(4.8 + gentleBobX * 0.6, 2.55 + gentleBobY * 0.6, 1.3);
        _planeRot.set(0.14 + pointerY * 0.12, -0.62 + Math.sin(tSec * 0.45) * 0.35, -0.16 + bank * 0.6);
        _camPos.set(0, 0, 12.5);
        _camLookAt.set(0, 0, 0);
        break;
      }
    }

    return {
      planePos: _planePos,
      planeRot: _planeRot,
      planeScale: curIdx === 1 || curIdx === 2 ? 0.94 : curIdx === 6 ? 0.72 : 0.82,
      camPos: _camPos,
      camLookAt: _camLookAt,
      isWiping: false,
      wipeSeg: seg,
      wipeT: 0
    };
  }

  // =========================================================================
  // 7 DISTINCT MULTI-DIRECTIONAL 3D SCREEN-CLEARING MANEUVERS!
  // =========================================================================
  _camPos.set(0, 0, 12.4);
  _camLookAt.set(0, 0, 0);
  let planeScale = 1.25 + Math.sin(w * Math.PI) * 0.55;

  if (seg === 0) {
    // 0 -> 1: LEFT -> RIGHT close-up foreground cloud-curtain sweep
    _planePos.set(lerp(-9.5, 9.5, w), Math.sin(w * Math.PI) * 0.9, lerp(2.0, 4.4, Math.sin(w * Math.PI)));
    _planeRot.set(0.12, 0.08, Math.sin(w * Math.PI * 2) * 0.42);
  } else if (seg === 1) {
    // 1 -> 2: TOP-RIGHT -> BOTTOM-LEFT steep diagonal slipstream dive (showing top wings!)
    _planePos.set(lerp(9.2, -9.2, w), lerp(5.4, -5.4, w), lerp(2.2, 4.5, Math.sin(w * Math.PI)));
    _planeRot.set(0.65, Math.PI - 0.55, -0.68 * Math.sin(w * Math.PI));
  } else if (seg === 2) {
    // 2 -> 3: BOTTOM -> TOP dramatic vertical sky-climb (showing underside & tail!)
    _planePos.set(Math.sin(w * Math.PI * 1.5) * 1.4, lerp(-6.2, 6.2, w), 3.6);
    _planeRot.set(0.2, 0.25, Math.PI / 2 - 0.12 + Math.cos(w * Math.PI * 1.5) * 0.2);
  } else if (seg === 3) {
    // 3 -> 4: RIGHT -> LEFT high-speed crosswind flyby
    _planePos.set(lerp(9.6, -9.6, w), -0.4 + Math.cos(w * Math.PI) * 0.8, 4.0);
    _planeRot.set(-0.28, Math.PI - 0.15, Math.sin(w * Math.PI) * 0.55);
  } else if (seg === 4) {
    // 4 -> 5: CORKSCREW BARREL ROLL climbing across center!
    _planePos.set(lerp(-8.8, 8.8, w), lerp(-2.2, 2.8, w), 3.8 + Math.sin(w * Math.PI) * 1.2);
    _planeRot.set(w * Math.PI * 2, 0.22, 0.28);
  } else if (seg === 5) {
    // 5 -> 6: BOTTOM-LEFT -> TOP-RIGHT twilight diagonal ascent
    _planePos.set(lerp(-9.0, 9.0, w), lerp(-5.0, 5.2, w), 3.6);
    _planeRot.set(-0.35, -0.2, 0.58);
  } else {
    // 6 -> 7: CURVED SUNSET RUNWAY BARREL-ARC (top-left -> dip low -> climb right)
    const u = 1 - w;
    const x = u * u * -9.2 + 2 * u * w * 0.2 + w * w * 9.4;
    const y = u * u * 3.8 + 2 * u * w * -4.2 + w * w * 3.2;
    const dx = 2 * u * 9.4 + 2 * w * 9.2;
    const dy = 2 * u * -8.0 + 2 * w * 7.4;
    _planePos.set(x, y, 3.4 + Math.sin(w * Math.PI) * 1.3);
    _planeRot.set(Math.sin(w * Math.PI) * 0.5, 0.12, Math.atan2(dy, dx));
  }

  return {
    planePos: _planePos,
    planeRot: _planeRot,
    planeScale,
    camPos: _camPos,
    camLookAt: _camLookAt,
    isWiping: true,
    wipeSeg: seg,
    wipeT: w
  };
}
