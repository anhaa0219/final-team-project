// A low-poly bicycle and its rider: frame points in the bike's side plane, the seated rider.
import { Mesh, SphereGeometry } from 'three';
import { material } from '@/lib/scene/box';
import { makePerson } from '@/lib/scene/person';

export const WHEEL_R = 0.34;
export const AXLE_Z = 0.55; // wheelbase 1.1 m: about 1.8 m tyre to tyre
export const CRANK_M = 0.17;
export const FRAME_PAINT = '#1f6fb2';
export const METAL = '#b8bec6';
export const HIP = { y: 0.97, z: 0.24 }; // the rider's hips, on the saddle
export const LEAN = -0.5; // the rider leans forward to the bars

/** A point in the bike's side plane: height, then along (front = -z). */
export type FramePoint = [y: number, z: number];

export const BOTTOM_BRACKET: FramePoint = [0.3, 0.08];
const SEAT: FramePoint = [0.86, 0.22];
const HEAD_TOP: FramePoint = [1.0, -0.4];
const HEAD_LOW: FramePoint = [0.78, -0.45];
const REAR_AXLE: FramePoint = [WHEEL_R, AXLE_Z];
const FRONT_AXLE: FramePoint = [WHEEL_R, -AXLE_Z];

export const FRAME_TUBES: Array<[FramePoint, FramePoint]> = [
  [BOTTOM_BRACKET, SEAT],
  [SEAT, HEAD_TOP],
  [BOTTOM_BRACKET, HEAD_LOW],
  [HEAD_LOW, HEAD_TOP],
  [BOTTOM_BRACKET, REAR_AXLE],
  [SEAT, REAR_AXLE],
  [HEAD_LOW, FRONT_AXLE],
];

/** A seated rider in a helmet, pivoting at the hips; the legs are posed every frame. */
export function makeCyclist() {
  const person = makePerson({ shirt: '#f1c40f', pants: '#2b3445' });
  const helmet = new Mesh(
    new SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    material('#e74c3c'),
  );
  helmet.position.y = 0.04;
  helmet.castShadow = true;
  person.head.add(helmet);
  for (const arm of person.arms) {
    arm.root.rotation.x = 0.2;
    arm.joint.rotation.x = 0.25;
  }
  // Pivot at the hips so leaning forward keeps the rider on the saddle.
  person.group.position.set(0, -0.86, 0);
  return person;
}
