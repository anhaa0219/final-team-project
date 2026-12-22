import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { makeMedian } from '@/lib/scene/props';
import { joinStreet, paintLine, ROAD, roadSlab, STREET_END } from '@/lib/scene/street';
import { noiseTexture } from '@/lib/scene/textures';
import { seededRandom, treePlanter } from '@/lib/scene/trees';

const SHOULDER = 9; // хөвөөний гадна ирмэг
const MEDIAN = 1.4;
const GAP = [4, 18] as const; // тусгаарлах зурвасын завсар

/** Trees and far hills, `clear` metres from the road; `side` keeps them to one side of z = 0. */
export function addCountryside(group: THREE.Group, { clear = 14, side = 0 } = {}) {
  const random = seededRandom(23);
  const plant = treePlanter(group, random);
  for (let i = 0; i < 46; i++) {
    const x = (i % 2 ? 1 : -1) * (clear + random() * 60);
    const z = random() * 200 - 100;
    plant(x, side ? side * (Math.abs(z) + 6) : z, 0.9 + random() * 0.7);
  }
  const hill = material('#7fae68');
  for (const [x, z, r, h] of [
    [-95, -95, 46, 15],
    [-30, -125, 52, 19],
    [48, -120, 48, 13],
    [105, -70, 40, 17],
    [-110, 10, 34, 12],
    [112, 40, 36, 11],
  ]) {
    if (z * side < 0) continue;
    const mound = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12), hill);
    mound.scale.y = h / r;
    mound.position.set(x, -1, z);
    group.add(mound);
  }
}

/** A road outside town: no footways, crossroads or houses; gravel shoulders. */
export function makeCountryRoad() {
  const group = new THREE.Group();
  const gravel = material('#ffffff', { map: noiseTexture('#a89a82', 0.3, [1, 40]) });
  joinStreet(group, { footways: false });
  for (const side of [-1, 1]) {
    const x = side * (ROAD + 0.9);
    group.add(box([1.8, 0.03, 2 * STREET_END], gravel, [x, 0.015, 0], false));
    group.add(paintLine(0.15, 2 * STREET_END, side * (ROAD - 0.25), 0));
  }
  addCountryside(group);
  return group;
}

/** A motorway: two carriageways with a planted strip between them, hard shoulders and guard rails. */
export function makeMotorway({ gap = false }: { gap?: boolean }) {
  const group = new THREE.Group();
  const steel = material('#b9c0c8', { metalness: 0.6, roughness: 0.4 });
  if (gap) {
    group.add(makeMedian(0, MEDIAN, -STREET_END, GAP[0]));
    group.add(makeMedian(0, MEDIAN, GAP[1], STREET_END));
  } else {
    group.add(makeMedian(0, MEDIAN, -STREET_END, STREET_END));
  }
  for (const side of [-1, 1]) {
    const [inner, outer] = [side * (ROAD - 0.1), side * SHOULDER];
    const [x0, x1] = [Math.min(inner, outer), Math.max(inner, outer)];
    group.add(roadSlab(x0, x1, -STREET_END, STREET_END, 0.038));
    group.add(paintLine(0.2, 2 * STREET_END, side * ROAD, 0));
    for (let z = -STREET_END; z < STREET_END; z += 6) {
      group.add(paintLine(0.15, 3, side * 3.35, z + 1.5));
      group.add(box([0.1, 0.7, 0.1], steel, [side * (SHOULDER + 0.4), 0.35, z]));
    }
    group.add(box([0.06, 0.3, 2 * STREET_END], steel, [side * (SHOULDER + 0.32), 0.62, 0]));
  }
  addCountryside(group);
  return group;
}
