// Shared, mutable interaction state for the backdrop. Written by pointer events, read every frame.
export type BackdropControls = {
  speed: number; // m/s the world scrolls by
  distance: number; // metres travelled so far (drives texture and prop scrolling)
  targetSpeed: number;
  orbit: number; // camera angle around the car (radians)
  lift: number; // camera height offset
  isDragging: boolean;
  lastInteraction: number; // performance.now() of the last drag/scroll
};

export const MIN_SPEED = 8;
export const MAX_SPEED = 48;

export function createControls(): BackdropControls {
  return {
    speed: 24,
    distance: 0,
    targetSpeed: 24,
    orbit: 0.55,
    lift: 0,
    isDragging: false,
    lastInteraction: 0,
  };
}
