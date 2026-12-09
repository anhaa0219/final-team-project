import { BoxGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from 'three';
import { mergeOrNull } from './streetGeometry';
import { toLocal } from './ubCity';

const SPACING = 24; // metres between lamps around the square
const POLE = 9;

export type SquareLamps = {
  metal: BufferGeometry | null;
  globes: BufferGeometry | null;
  lights: { x: number; z: number }[]; // where the glows go
};

/**
 * Tall twin-globe lamps around the edge of Sükhbaatar Square, every 24 m along its outline,
 * in a chunk's frame. They light the square's paving at night.
 */
export function buildSquareLamps(square: number[] | undefined, start: number): SquareLamps {
  const metal: BufferGeometry[] = [];
  const globes: BufferGeometry[] = [];
  const lights: { x: number; z: number }[] = [];
  const ring = square ? toLocal(square, start) : [];
  let carry = 0;
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    for (let d = carry; d < length; d += SPACING) {
      const [x, z] = [a.x + ((b.x - a.x) * d) / length, a.z + ((b.z - a.z) * d) / length];
      metal.push(
        new CylinderGeometry(0.09, 0.16, POLE, 10).translate(x, POLE / 2, z),
        new CylinderGeometry(0.3, 0.36, 0.5, 12).translate(x, 0.25, z),
        new BoxGeometry(1.6, 0.08, 0.08).translate(x, POLE - 0.3, z),
      );
      for (const side of [-0.75, 0.75]) {
        globes.push(new SphereGeometry(0.28, 14, 10).translate(x + side, POLE - 0.05, z));
      }
      lights.push({ x, z });
    }
    carry = (carry - length) % SPACING;
    if (carry < 0) carry += SPACING;
  }
  return { metal: mergeOrNull(metal), globes: mergeOrNull(globes), lights };
}
