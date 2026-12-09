import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BLOCK, CURB, ROAD, SIDEWALK, type Spot } from './cityPlan';

const PAINT_Y = 0.012;

function slab(width: number, length: number, x: number, z: number, y = PAINT_Y, height = 0.01) {
  const box = new BoxGeometry(width, height, length);
  box.translate(x, y, z);
  return box;
}

/** Lane dashes, centre double line, stop line and two zebra crossings for one block. */
export function buildMarkings(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (let z = -3; z > -BLOCK.frontage + 6; z -= 9) {
    parts.push(slab(0.14, 3, 0, z), slab(0.14, 3, ROAD.left + 3.5, z));
  }
  const solid = BLOCK.frontage - 6;
  parts.push(
    slab(0.13, solid, ROAD.centre - 0.14, -solid / 2),
    slab(0.13, solid, ROAD.centre + 0.14, -solid / 2),
  );
  parts.push(slab(0.22, solid, ROAD.busLane, -solid / 2)); // bus lane edge
  parts.push(
    slab(ROAD.right - ROAD.centre, 0.45, (ROAD.right + ROAD.centre) / 2, -BLOCK.frontage + 4.5),
  );
  for (const zebra of [-BLOCK.frontage + 1.8, -BLOCK.length + 2.2]) {
    for (let x = ROAD.left + 0.7; x < ROAD.right - 0.4; x += 1.1)
      parts.push(slab(0.55, 3.2, x, zebra));
  }
  return mergeGeometries(parts);
}

/** Raised pavements with their curbs along both sides of the block. */
export function buildSidewalks() {
  const length = BLOCK.frontage;
  const walks: BufferGeometry[] = [];
  const curbs: BufferGeometry[] = [];
  for (const side of [1, -1]) {
    const edge = side === 1 ? ROAD.right : ROAD.left;
    walks.push(slab(SIDEWALK, length, edge + (side * SIDEWALK) / 2, -length / 2, CURB / 2, CURB));
    curbs.push(slab(0.25, length, edge + side * 0.125, -length / 2, CURB / 2 + 0.01, CURB + 0.02));
  }
  return { walks: mergeGeometries(walks), curbs: mergeGeometries(curbs) };
}

/** Lamp posts leaning over the road: poles + arms (metal) and the lamp heads (glowing). */
export function buildLamps(lamps: Spot[]) {
  const metal: BufferGeometry[] = [];
  const heads: BufferGeometry[] = [];
  for (const { x, z, side } of lamps) {
    const pole = new CylinderGeometry(0.07, 0.11, 8, 10);
    pole.translate(x, 4, z);
    const arm = new BoxGeometry(2, 0.08, 0.08);
    arm.translate(x - side * 1, 7.95, z);
    const head = new BoxGeometry(0.75, 0.16, 0.36);
    head.translate(x - side * 1.85, 7.85, z);
    metal.push(pole, arm);
    heads.push(head);
  }
  return { metal: mergeGeometries(metal), heads: mergeGeometries(heads) };
}
