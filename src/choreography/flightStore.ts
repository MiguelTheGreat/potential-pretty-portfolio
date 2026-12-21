export interface GlobePinScreen {
  id: string;
  city: string;
  eraIndex: number;
  x: number;
  y: number;
  visible: boolean;
}

export interface FlightState {
  progress: number;          // Smoothed weighted progress 0 .. 9
  targetProgress: number;    // Raw weighted progress 0 .. 9
  velocity: number;
  pointerX: number;          // -1 .. 1
  pointerY: number;          // -1 .. 1
  planeScreenX: number;
  planeScreenY: number;
  tailScreenX: number;
  tailScreenY: number;
  isWiping: boolean;
  // Ghibli Wing-to-Wing Follow-Cam PoV live state
  cameraZoom: number;
  followIntensity: number;
  followDirX: number;
  followDirY: number;
  // Interactive Career Globe state + tiny globe-hopping plane coordinates
  activeCareerEra: number;   // 0 .. 3
  globePins: GlobePinScreen[];
  globePlaneActive: boolean;
  globePlaneX: number;
  globePlaneY: number;
  globePlaneZ: number;
  globePlaneDx: number;
  globePlaneDy: number;
  globePlaneDz: number;
  // Celebratory click-the-plane stunt
  barrelRollActive: boolean;
  barrelRollT: number;
}

export const TOTAL_SECTIONS = 10;
export const MAX_PROGRESS = TOTAL_SECTIONS - 1; // 9.0

export const flightStore: FlightState = {
  progress: 0,
  targetProgress: 0,
  velocity: 0,
  pointerX: 0,
  pointerY: 0,
  planeScreenX: 0,
  planeScreenY: 0,
  tailScreenX: 0,
  tailScreenY: 0,
  isWiping: false,
  cameraZoom: 1,
  followIntensity: 0,
  followDirX: 1,
  followDirY: 0,
  activeCareerEra: 0,
  globePins: [
    { id: 'manila-2', city: 'Manila',  eraIndex: 0, x: -200, y: -200, visible: false },
    { id: 'seoul',    city: 'Seoul',   eraIndex: 1, x: -200, y: -200, visible: false },
    { id: 'bangkok',  city: 'Bangkok', eraIndex: 2, x: -200, y: -200, visible: false }
  ],
  globePlaneActive: false,
  globePlaneX: 0,
  globePlaneY: 0,
  globePlaneZ: 0,
  globePlaneDx: 1,
  globePlaneDy: 0,
  globePlaneDz: 0,
  barrelRollActive: false,
  barrelRollT: 0
};

export function triggerBarrelRoll() {
  flightStore.barrelRollActive = true;
  flightStore.barrelRollT = 0;
}
