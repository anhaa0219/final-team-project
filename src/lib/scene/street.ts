import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { noiseTexture, pavingTexture } from '@/lib/scene/textures';

export const ROAD = 6; // замын хагас өргөн (хоёр чиглэл, тус бүр 6 м)
export const SIDEWALK = 1.6;
export const STREET_END = 110;
const CURB_H = 0.16;
const TILE = 6; // асфальтын зургийн нэг хавтангийн урт

const PAINT = material('#f4f4f4', { roughness: 0.6 });

/** Asphalt from (x0, z0) to (x1, z1); its top lies at `top`. */
export function roadSlab(x0: number, x1: number, z0: number, z1: number, top = 0.04) {
  const [width, depth] = [x1 - x0, z1 - z0];
  const map = noiseTexture('#454b54', 0.18, [width / TILE, depth / TILE]);
  const height = 0.04;
  return box(
    [width, height, depth],
    material('#ffffff', { map }),
    [(x0 + x1) / 2, top - height / 2, (z0 + z1) / 2],
    false,
  );
}

/** Raised, paved footway from (x0, z0) to (x1, z1). */
export function walkSlab(x0: number, x1: number, z0: number, z1: number) {
  const [width, depth] = [x1 - x0, z1 - z0];
  const curb = material('#c9ced6');
  const top = material('#ffffff', { map: pavingTexture([width / 2, depth / 2]) });
  return box(
    [width, CURB_H, depth],
    [curb, curb, top, curb, curb, curb],
    [(x0 + x1) / 2, CURB_H / 2, (z0 + z1) / 2],
    false,
  );
}

/** White paint on the road, centred on (x, z). */
export function paintLine(width: number, depth: number, x: number, z: number) {
  return box([width, 0.01, depth], PAINT, [x, 0.045, z], false);
}

/** Both footways of the north–south street between z0 and z1. */
export function addFootways(group: THREE.Group, z0: number, z1: number) {
  for (const side of [-1, 1]) {
    const [inner, outer] = [side * ROAD, side * (ROAD + SIDEWALK)];
    group.add(walkSlab(Math.min(inner, outer), Math.max(inner, outer), z0, z1));
  }
}

/** Carries the centre line and, in town, the footways through z = 0, where the crossroads was. */
export function joinStreet(group: THREE.Group, { footways = true } = {}) {
  if (footways) addFootways(group, -ROAD, ROAD);
  for (let z = -11; z < 12; z += 3) group.add(paintLine(0.15, 1.6, 0, z + 0.8));
}
