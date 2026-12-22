import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { joinStreet, roadSlab } from '@/lib/scene/street';

const END = 110;
const HALF = 5.6; // дээд замын хагас өргөн
const CLEARANCE = 5.2; // доогуур өнгөрөх өндөр
const THICK = 0.9;
/** How high the road on top lies: vehicles up there use it as their `y`. */
export const DECK = CLEARANCE + THICK;

/** A second road crosses above the street on a bridge: the street runs under it. */
export function makeOverpass() {
  const group = new THREE.Group();
  const concrete = material('#b3b8bf');
  const steel = material('#8b949e', { metalness: 0.6, roughness: 0.4 });
  joinStreet(group);
  group.add(box([2 * END, THICK, 2 * HALF + 0.8], concrete, [0, CLEARANCE + THICK / 2, 0]));
  group.add(roadSlab(-END, END, -HALF, HALF, DECK + 0.03));
  for (const side of [-1, 1]) {
    group.add(box([2 * END, 0.55, 0.3], concrete, [0, DECK + 0.27, side * (HALF + 0.25)]));
    group.add(box([2 * END, 0.08, 0.08], steel, [0, DECK + 0.95, side * (HALF + 0.25)]));
    for (const x of [9.2, 24, 39, 54, 69, 84]) {
      group.add(box([1, CLEARANCE, 8], concrete, [side * x, CLEARANCE / 2, 0]));
    }
  }
  const paint = material('#f4f4f4', { roughness: 0.6 });
  for (let x = -END; x < END; x += 3) {
    group.add(box([1.6, 0.01, 0.15], paint, [x + 0.8, DECK + 0.04, 0], false));
  }
  return group;
}
