import {
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  type BufferGeometry,
} from 'three';
import type { UbStatue } from './ubCity';
import { mergeOrNull } from './streetGeometry';

type Part = [BufferGeometry, [number, number, number], [number, number, number]?];

/** Places parts (geometry, position, rotation xyz) and returns them as plain geometries. */
function place(parts: Part[]): BufferGeometry[] {
  return parts.map(([geometry, [x, y, z], rotation = [0, 0, 0]]) => {
    geometry.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2]);
    return geometry.translate(x, y, z);
  });
}

const capsule = (radius: number, length: number) => new CapsuleGeometry(radius, length, 6, 12);
const limb = (top: number, bottom: number, length: number) =>
  new CylinderGeometry(top, bottom, length, 10);

/** A horse with a rider saluting, one foreleg raised: the Sükhbaatar pose (faces +z). */
function rider(): BufferGeometry[] {
  return place([
    [capsule(0.7, 1.6), [0, 2.05, 0], [Math.PI / 2, 0, 0]],
    [capsule(0.33, 0.9), [0, 2.8, 1.1], [0.62, 0, 0]],
    [capsule(0.22, 0.55), [0, 3.3, 1.55], [1.9, 0, 0]],
    [limb(0.13, 0.1, 1.7), [-0.33, 1.05, -0.75]],
    [limb(0.13, 0.1, 1.7), [0.33, 1.05, -0.75]],
    [limb(0.12, 0.1, 1.7), [-0.33, 1.05, 0.8]],
    [limb(0.12, 0.1, 1.5), [0.33, 1.75, 1.3], [1.05, 0, 0]],
    [limb(0.09, 0.04, 1.1), [0, 1.7, -1.3], [-0.5, 0, 0]],
    [capsule(0.3, 0.6), [0, 3.25, 0.05]],
    [new SphereGeometry(0.21, 12, 10), [0, 3.85, 0.12]],
    [capsule(0.13, 0.8), [-0.55, 2.55, 0.15], [0.3, 0, 0.15]],
    [capsule(0.13, 0.8), [0.55, 2.55, 0.15], [0.3, 0, -0.15]],
    [capsule(0.1, 0.75), [0.35, 3.85, 0.35], [-0.6, 0, -0.5]],
  ]);
}

/** A seated khan on a throne (faces +z). */
function khan(): BufferGeometry[] {
  return place([
    [new BoxGeometry(2.2, 1.6, 1.7), [0, 0.8, -0.2]],
    [new BoxGeometry(2.3, 2.6, 0.4), [0, 1.9, -1]],
    [capsule(0.62, 0.9), [0, 2.55, -0.25]],
    [new BoxGeometry(1.5, 0.55, 1.3), [0, 1.85, 0.45]],
    [new BoxGeometry(1.4, 1.6, 0.55), [0, 0.8, 1]],
    [capsule(0.17, 0.8), [-0.78, 2.3, 0.2], [1.2, 0, 0]],
    [capsule(0.17, 0.8), [0.78, 2.3, 0.2], [1.2, 0, 0]],
    [new SphereGeometry(0.36, 14, 12), [0, 3.75, -0.2]],
    [new ConeGeometry(0.42, 0.5, 14), [0, 4.2, -0.2]],
  ]);
}

/** A standing figure in a long coat (faces +z). */
function walker(): BufferGeometry[] {
  return place([
    [limb(0.32, 0.52, 2.2), [0, 1.1, 0]],
    [capsule(0.33, 0.45), [0, 2.35, 0]],
    [new SphereGeometry(0.2, 12, 10), [0, 2.95, 0.02]],
    [capsule(0.11, 0.85), [-0.42, 2.0, 0.05], [0.1, 0, 0.12]],
    [capsule(0.11, 0.85), [0.42, 2.0, 0.05], [0.1, 0, -0.12]],
  ]);
}

const POSES = { equestrian: rider, seated: khan, standing: walker };
const SCALE = { equestrian: 1.25, seated: 1.2, standing: 1.1 };
const PEDESTAL = { equestrian: [4.2, 4, 6], seated: [3.2, 2.2, 3], standing: [1.8, 2.6, 1.8] };

/**
 * The statues of one chunk: bronze figures on granite pedestals, turned to face the avenue.
 * Chinggis Khaan sits far larger than life, as he does in front of the Government Palace.
 */
export function buildStatues(statues: UbStatue[], start: number) {
  const bronze: BufferGeometry[] = [];
  const granite: BufferGeometry[] = [];
  for (const statue of statues) {
    const [x, z] = [statue.x, -(statue.s - start)];
    const scale = SCALE[statue.k] * (/Чингис/.test(statue.n) ? 2.1 : 1);
    const [w, h, d] = PEDESTAL[statue.k].map((size) => size * scale);
    const pedestal = new BoxGeometry(w, h, d);
    const cap = new BoxGeometry(w * 1.12, 0.3 * scale, d * 1.12);
    granite.push(pedestal.translate(x, h / 2, z), cap.translate(x, h + 0.15 * scale, z));
    for (const part of POSES[statue.k]()) {
      part.scale(scale, scale, scale).rotateY(x > 0 ? -Math.PI / 2 : Math.PI / 2); // face the avenue
      bronze.push(part.translate(x, h + 0.3 * scale, z));
    }
  }
  return { bronze: mergeOrNull(bronze), granite: mergeOrNull(granite) };
}

export type Colonnade = { x: number; from: number; to: number }; // route frame, s from < to

/** The white colonnade of the Chinggis Khaan memorial, in a chunk's frame. */
export function buildColonnade({ x, from, to }: Colonnade, start: number) {
  const parts: BufferGeometry[] = [];
  const [front, back, height] = [x - 6, x + 10, 16];
  const [near, far] = [-(from - 6 - start), -(to + 6 - start)];
  for (let z = near; z >= far; z -= 5.2) {
    for (const row of [front, back]) {
      parts.push(new CylinderGeometry(0.55, 0.62, height, 16).translate(row, height / 2, z));
    }
  }
  const length = near - far + 2;
  parts.push(
    new BoxGeometry(back - front + 3, 1.6, length).translate(
      (front + back) / 2,
      height + 0.8,
      (near + far) / 2,
    ),
    new BoxGeometry(back - front + 4, 0.8, length + 1).translate(
      (front + back) / 2,
      0.4,
      (near + far) / 2,
    ),
  );
  return mergeOrNull(parts);
}
