import {
  CylinderGeometry,
  Float32BufferAttribute,
  PlaneGeometry,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { seeded, type Spot } from './cityPlan';

const CARDS_PER_TREE = 230;
const CROWN = { centre: 5, radius: 2.3, squash: 0.8 }; // ellipsoid the leaf cards fill

/** Trunk plus six branches reaching up and out. */
function woodFor(x: number, z: number, index: number): BufferGeometry[] {
  const trunk = new CylinderGeometry(0.11, 0.19, 3.4, 8);
  trunk.translate(x, 1.7, z);
  const parts: BufferGeometry[] = [trunk];
  for (let b = 0; b < 6; b++) {
    const branch = new CylinderGeometry(0.03, 0.07, 2.4, 5);
    branch.translate(0, 1.2, 0);
    branch.rotateZ(0.55 + (b % 2) * 0.25);
    branch.rotateY((b / 6) * Math.PI * 2 + index);
    branch.translate(x, 3.1, z);
    parts.push(branch);
  }
  return parts;
}

/**
 * Leaf cards: small alpha-cut quads scattered through the crown at random angles. Each card
 * carries a shade (dark inside and underneath, bright on the sunny top) as a vertex colour.
 */
function leavesFor(x: number, z: number, random: () => number): BufferGeometry[] {
  const cards: BufferGeometry[] = [];
  for (let i = 0; i < CARDS_PER_TREE; i++) {
    const card = new PlaneGeometry(1.35, 1.35);
    card.rotateX(random() * Math.PI);
    card.rotateY(random() * Math.PI * 2);
    card.rotateZ(random() * Math.PI);
    // A point inside the ellipsoid, biased toward the surface where leaves catch light.
    const u = random() * Math.PI * 2;
    const v = Math.acos(2 * random() - 1);
    const r = CROWN.radius * Math.cbrt(0.35 + random() * 0.65);
    const [dx, dy, dz] = [
      r * Math.sin(v) * Math.cos(u),
      r * Math.cos(v) * CROWN.squash,
      r * Math.sin(v) * Math.sin(u),
    ];
    card.translate(x + dx, CROWN.centre + dy, z + dz);
    const outside = r / CROWN.radius;
    const shade = 0.45 + outside * 0.3 + Math.max(0, dy / CROWN.radius) * 0.25 + random() * 0.12;
    card.setAttribute('color', new Float32BufferAttribute(new Array(12).fill(shade), 3));
    cards.push(card);
  }
  return cards;
}

/** Street trees: trunk + bare branches (always) and a leafy crown (faded by season). */
export function buildTrees(trees: Spot[]) {
  const wood: BufferGeometry[] = [];
  const crowns: BufferGeometry[] = [];
  trees.forEach(({ x, z }, index) => {
    const random = seeded(index * 131 + Math.round(z * 7) + 5);
    wood.push(...woodFor(x, z, index));
    crowns.push(...leavesFor(x, z, random));
  });
  return { wood: mergeGeometries(wood), crowns: mergeGeometries(crowns) };
}
