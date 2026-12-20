export interface FlightState {
  progress: number;       // Smoothed continuous progress 0 .. 9
  targetProgress: number; // Raw scroll progress 0 .. 9
  velocity: number;       // Scroll velocity for subtle propeller speed
  pointerX: number;       // -1 .. 1
  pointerY: number;       // -1 .. 1
}

export const TOTAL_SECTIONS = 10;
export const MAX_PROGRESS = TOTAL_SECTIONS - 1; // 9.0

export const flightStore: FlightState = {
  progress: 0,
  targetProgress: 0,
  velocity: 0,
  pointerX: 0,
  pointerY: 0
};
