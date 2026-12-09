import { BoxGeometry, CylinderGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CURB, ROAD, SIDEWALK, type AvenuePlan, type Span, type Spot } from './cityPlan';

const PAINT_Y = 0.012;
const DASH = { length: 3, every: 9 };

function slab(width: number, length: number, x: number, z: number, y = PAINT_Y, height = 0.01) {
  const box = new BoxGeometry(width, height, length);
  box.translate(x, y, z);
  return box;
}

const along = (span: Span) => ({ length: span.from - span.to, middle: (span.from + span.to) / 2 });
export const mergeOrNull = (parts: BufferGeometry[]) =>
  parts.length ? mergeGeometries(parts) : null;

/** Lane dashes, the centre double line, bus lane edge, stop lines and zebra crossings. */
export function buildMarkings(plan: AvenuePlan, start: number): BufferGeometry | null {
  const parts: BufferGeometry[] = [];
  for (const span of plan.open) {
    const { length, middle } = along(span);
    if (length < 0.5) continue;
    parts.push(
      slab(0.13, length, ROAD.centre - 0.14, middle),
      slab(0.13, length, ROAD.centre + 0.14, middle),
      slab(0.22, length, ROAD.busLane, middle),
    );
    // Dashes sit on a grid along the whole route, so they line up across chunks.
    const firstS = Math.ceil((start - span.from) / DASH.every) * DASH.every;
    for (let s = firstS; -(s - start) - DASH.length > span.to; s += DASH.every) {
      const z = -(s - start) - DASH.length / 2;
      parts.push(slab(0.14, DASH.length, 0, z), slab(0.14, DASH.length, ROAD.left + 3.5, z));
    }
  }
  for (const z of plan.stops) {
    parts.push(slab(ROAD.right - ROAD.centre, 0.45, (ROAD.right + ROAD.centre) / 2, z));
  }
  for (const z of plan.zebras) {
    for (let x = ROAD.left + 0.7; x < ROAD.right - 0.4; x += 1.1) parts.push(slab(0.55, 3.2, x, z));
  }
  return mergeOrNull(parts);
}

/** Raised pavements with their curbs, broken where side streets come in. */
export function buildSidewalks(plan: AvenuePlan) {
  const walks: BufferGeometry[] = [];
  const curbs: BufferGeometry[] = [];
  for (const { side, spans } of plan.walks) {
    const edge = side === 1 ? ROAD.right : ROAD.left;
    for (const span of spans) {
      const { length, middle } = along(span);
      if (length < 0.5) continue;
      walks.push(slab(SIDEWALK, length, edge + (side * SIDEWALK) / 2, middle, CURB / 2, CURB));
      curbs.push(slab(0.25, length, edge + side * 0.125, middle, CURB / 2 + 0.01, CURB + 0.02));
    }
  }
  return { walks: mergeOrNull(walks), curbs: mergeOrNull(curbs) };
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
  return { metal: mergeOrNull(metal), heads: mergeOrNull(heads) };
}

/**
 * Traffic lights at each junction: a pole on each curb with a three-lamp head facing the
 * traffic that reaches it. The lit lamp is green — the drive rides the green wave.
 */
export function buildSignals(signals: number[]) {
  const metal: BufferGeometry[] = [];
  const green: BufferGeometry[] = [];
  for (const z of signals) {
    const poles: [number, number, number][] = [
      [ROAD.right + 0.5, z + 15, 1],
      [ROAD.left - 0.5, z - 15, -1],
    ];
    for (const [x, near, facing] of poles) {
      const pole = new CylinderGeometry(0.08, 0.1, 5.4, 8);
      pole.translate(x, 2.7, near);
      const housing = new BoxGeometry(0.42, 1.25, 0.32);
      housing.translate(x, 4.6, near);
      const lamp = new CylinderGeometry(0.13, 0.13, 0.06, 12);
      lamp.rotateX(Math.PI / 2);
      lamp.translate(x, 4.2, near + facing * 0.18);
      metal.push(pole, housing);
      green.push(lamp);
    }
  }
  return { metal: mergeOrNull(metal), green: mergeOrNull(green) };
}
