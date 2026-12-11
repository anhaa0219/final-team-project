// Where things sit in the player's car, in the simulation's car frame:
// origin on the ground at the middle of the wheelbase, +x = driver's right, front = -z.
// Measured from public/models/car/Hatchback.glb: left-hand drive, steering wheel centre at
// (-0.36, 0.94, -0.46), wing mirrors at x = ±0.98, roof lining about 1.40 m up.

export type CameraView = 'cockpit' | 'chase';

export const SEAT_X = -0.36; // the driver's seat, straight behind the steering wheel
export const EYE_POSITION: [number, number, number] = [SEAT_X, 1.22, 0];
export const EYE_ROTATION: [number, number, number] = [-0.15, 0, 0];
export const SHOULDER_HEIGHT = 1.03;
export const SHOULDER_Z = 0.03;
export const SHOULDER_HALF_WIDTH = 0.19;
export const HIP_POSITION: [number, number, number] = [0, 0.61, -0.05]; // x is relative to SEAT_X

// Mirror cameras: just behind each wing-mirror glass, and inside the cabin looking out the back.
export const MIRROR_CAMERAS = {
  left: [-1.02, 1.04, -0.6] as [number, number, number],
  rear: [0, 1.22, 0.9] as [number, number, number],
  right: [1.02, 1.04, -0.6] as [number, number, number],
};
