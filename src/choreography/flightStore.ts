export interface FlightState {
  progress: number;          // Smoothed continuous progress 0 .. 7
  targetProgress: number;    // Raw scroll progress 0 .. 7
  velocity: number;          // Scroll velocity for banking & propeller surge
  pointerX: number;          // -1 .. 1
  pointerY: number;          // -1 .. 1
  autopilot: boolean;
  inspectPlane: boolean;     // Free 3D orbit tour mode around the biplane!
  celebrationT: number;      // 0 when inactive, 0..1 during sunset flyby
  celebrationActive: boolean;
}

export const TOTAL_STOPS = 8;
export const MAX_PROGRESS = TOTAL_STOPS - 1; // 7.0

export const flightStore: FlightState = {
  progress: 0,
  targetProgress: 0,
  velocity: 0,
  pointerX: 0,
  pointerY: 0,
  autopilot: false,
  inspectPlane: false,
  celebrationT: 0,
  celebrationActive: false
};

export function triggerCelebrationFlyby() {
  flightStore.celebrationActive = true;
  flightStore.celebrationT = 0;
}
