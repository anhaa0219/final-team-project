import { STREET_CARS, type StreetCarModel } from '@/components/scene/streetCars';

// Where things sit in the player's car, in the simulation's car frame:
// origin on the ground at the middle of the wheelbase, +x = driver's right, front = -z.
// Everything follows the car's steering wheel (the offsets below were tuned in the hatchback).

export type CameraView = 'cockpit' | 'chase';
type Point = [number, number, number];

export type CarLayout = {
  seatX: number; // the driver's seat, straight behind the steering wheel
  eye: Point;
  eyeRotation: Point;
  shoulderHeight: number;
  shoulderZ: number;
  shoulderHalfWidth: number;
  hip: Point; // x is relative to seatX
  // Mirror cameras: just behind each wing-mirror glass, and inside the cabin looking out the back.
  mirrors: { left: Point; rear: Point; right: Point };
  // The model's own mirror glass, where the live mirror pictures are drawn.
  glass: Record<MirrorSide, { at: Point; size: [number, number] }>;
};

export type MirrorSide = 'left' | 'rear' | 'right';

const EYE_ABOVE_RIM = 0.29;
const EYE_BEHIND_RIM = 0.46;

function layoutFor(model: StreetCarModel): CarLayout {
  const { steeringCentre, wingMirror, mirrorGlass } = STREET_CARS[model];
  const [glassX, glassY, glassZ] = mirrorGlass.wing;
  const [seatX, rimY, rimZ] = steeringCentre;
  const eye: Point = [seatX, rimY + EYE_ABOVE_RIM, rimZ + EYE_BEHIND_RIM];
  const [mirrorX, mirrorY, mirrorZ] = wingMirror;
  return {
    seatX,
    eye,
    eyeRotation: [-0.15, 0, 0],
    shoulderHeight: eye[1] - 0.19,
    shoulderZ: eye[2] + 0.03,
    shoulderHalfWidth: 0.19,
    hip: [0, eye[1] - 0.61, eye[2] - 0.05],
    mirrors: {
      left: [mirrorX, mirrorY, mirrorZ],
      rear: [0, eye[1], eye[2] + 0.9],
      right: [-mirrorX, mirrorY, mirrorZ],
    },
    glass: {
      left: { at: [glassX, glassY, glassZ], size: mirrorGlass.wingSize },
      rear: { at: mirrorGlass.rear, size: mirrorGlass.rearSize },
      right: { at: [-glassX, glassY, glassZ], size: mirrorGlass.wingSize },
    },
  };
}

const LAYOUTS = Object.fromEntries(
  (Object.keys(STREET_CARS) as StreetCarModel[]).map((model) => [model, layoutFor(model)]),
) as Record<StreetCarModel, CarLayout>;

export function carLayout(model: StreetCarModel): CarLayout {
  return LAYOUTS[model];
}
