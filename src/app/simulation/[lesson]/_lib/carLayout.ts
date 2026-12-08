// Where things sit in the player's car, in the simulation's car frame:
// origin on the ground at the middle of the wheelbase, +x = driver's right, front = -z.
// Measured from public/models/car/CarConcept.glb (a centre-seat concept car).

export type CameraView = 'cockpit' | 'chase';

export const EYE_POSITION: [number, number, number] = [0, 0.98, -0.42];
export const EYE_ROTATION: [number, number, number] = [-0.15, 0, 0];
export const SHOULDER_HEIGHT = 0.79;
export const SHOULDER_Z = -0.39;
export const SHOULDER_HALF_WIDTH = 0.19;

// Mirror cameras: just behind each wing-mirror glass, and inside the cabin looking out the back.
export const MIRROR_CAMERAS = {
  left: [-1.1, 0.96, -0.2] as [number, number, number],
  rear: [0, 0.98, 0.3] as [number, number, number],
  right: [1.1, 0.96, -0.2] as [number, number, number],
};
