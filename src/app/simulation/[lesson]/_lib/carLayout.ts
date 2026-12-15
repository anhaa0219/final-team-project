import { STREET_CARS, type MirrorGlass, type StreetCarModel } from '@/components/scene/streetCars';

// Where things sit in the player's car, in the simulation's car frame:
// origin on the ground at the middle of the wheelbase, +x = driver's right, front = -z.
// Everything follows the car's steering wheel (the offsets below were tuned in the hatchback).

export type CameraView = 'cockpit' | 'chase';
type Point = [number, number, number];
export type MirrorSide = 'left' | 'rear' | 'right';
/** A mirror glass and the way the driver set it: `aimNormal` is the plane it reflects about. */
export type MirrorPlane = MirrorGlass & { aimNormal: Point };

export type CarLayout = {
  seatX: number; // the driver's seat, straight behind the steering wheel
  eye: Point;
  eyeRotation: Point;
  shoulderHeight: number;
  shoulderZ: number;
  shoulderHalfWidth: number;
  hip: Point; // x is relative to seatX
  mirrors: Record<MirrorSide, MirrorPlane>;
};

const EYE_ABOVE_RIM = 0.29;
const EYE_BEHIND_RIM = 0.46;
// Where the driver sets each mirror to look (+z = back): the wings a little outward and down, so the
// car's own side just shows at their inner edge; the rear-view mirror out of the back window.
const MIRROR_AIM: Record<MirrorSide, Point> = {
  left: [-0.07, -0.03, 1],
  rear: [0, -0.04, 1],
  right: [0.07, -0.03, 1],
};

const unit = ([x, y, z]: Point): Point => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

/** Law of reflection: the mirror's normal halves the turn from "eye → glass" to the aim. */
function aimed(glass: MirrorGlass, eye: Point, aim: Point): MirrorPlane {
  const toGlass = unit([
    glass.centre[0] - eye[0],
    glass.centre[1] - eye[1],
    glass.centre[2] - eye[2],
  ]);
  const out = unit(aim);
  return {
    ...glass,
    aimNormal: unit([out[0] - toGlass[0], out[1] - toGlass[1], out[2] - toGlass[2]]),
  };
}

function layoutFor(model: StreetCarModel): CarLayout {
  const { steeringCentre, mirrorGlass } = STREET_CARS[model];
  const [seatX, rimY, rimZ] = steeringCentre;
  const eye: Point = [seatX, rimY + EYE_ABOVE_RIM, rimZ + EYE_BEHIND_RIM];
  return {
    seatX,
    eye,
    eyeRotation: [-0.15, 0, 0],
    shoulderHeight: eye[1] - 0.19,
    shoulderZ: eye[2] + 0.03,
    shoulderHalfWidth: 0.19,
    hip: [0, eye[1] - 0.61, eye[2] - 0.05],
    mirrors: {
      left: aimed(mirrorGlass.left, eye, MIRROR_AIM.left),
      rear: aimed(mirrorGlass.rear, eye, MIRROR_AIM.rear),
      right: aimed(mirrorGlass.right, eye, MIRROR_AIM.right),
    },
  };
}

const LAYOUTS = Object.fromEntries(
  (Object.keys(STREET_CARS) as StreetCarModel[]).map((model) => [model, layoutFor(model)]),
) as Record<StreetCarModel, CarLayout>;

export function carLayout(model: StreetCarModel): CarLayout {
  return LAYOUTS[model];
}
