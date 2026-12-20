export interface FlightState {
  progress: number;       // Smoothed continuous progress 0 .. 9
  targetProgress: number; // Raw scroll progress 0 .. 9
  velocity: number;       // Scroll velocity
  pointerX: number;       // -1 .. 1
  pointerY: number;       // -1 .. 1
  planeScreenX: number;   // Live projected screen X of plane center (px)
  planeScreenY: number;   // Live projected screen Y of plane center (px)
  tailScreenX: number;    // Live projected screen X of plane tail (px)
  tailScreenY: number;    // Live projected screen Y of plane tail (px)
  isWiping: boolean;
  barrelRollActive: boolean;
  barrelRollT: number;    // 0 .. 1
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
  barrelRollActive: false,
  barrelRollT: 0
};

export function triggerBarrelRoll() {
  flightStore.barrelRollActive = true;
  flightStore.barrelRollT = 0;
}
