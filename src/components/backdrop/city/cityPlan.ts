// Street dimensions (metres) and the street furniture plan for one chunk of Peace Avenue.
// x: across the street (+ right), s: along the route; in a chunk, z = -(s - chunk start).
import type { Junction } from './ubCity';

// Two lanes each way plus a curb-side bus lane on our side, which keeps the chase camera over
// asphalt instead of in the trees and lamp posts.
export const ROAD = { left: -10.5, right: 7, centre: -3.5, busLane: 3.5 };
export const SIDEWALK = 6;
export const CURB = 0.16;
export const FRONT = { right: ROAD.right + SIDEWALK, left: ROAD.left - SIDEWALK };

export const FLOOR = 3.3;
export const SHOP_HEIGHT = 4.6;
export const FACADE_TILE = { width: 28, height: 8 * FLOOR, bays: 8 }; // one facade texture
export const STYLE_COUNT = 4; // brick, plaster, concrete, glass

const JUNCTION_HALF = 10; // pavement gap either side of a side street's centre line
const ZEBRA_OFFSET = 12.5; // zebra crossings this far before and after a junction
const LAMP_EVERY = 27;

export type Spot = { x: number; z: number; side: 1 | -1 };
export type Span = { from: number; to: number }; // z range, from > to (ahead is negative)
export type AvenuePlan = {
  open: Span[]; // avenue stretches outside junction boxes (for lane markings)
  walks: { side: 1 | -1; spans: Span[] }[];
  zebras: number[]; // z of each crossing's centre
  stops: number[]; // z of stop lines on our side
  lamps: Spot[];
  trees: Spot[];
  signals: number[]; // z of junctions with traffic lights
};

export function seeded(seed: number) {
  let value = (Math.abs(Math.floor(seed)) % 2147483646) + 1; // any seed, always positive
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/** [start, start + length) along s minus the blocked intervals, as z spans local to the chunk. */
function subtract(start: number, length: number, blocked: [number, number][]): Span[] {
  const spans: Span[] = [];
  let cursor = start;
  for (const [a, b] of [...blocked].sort((p, q) => p[0] - q[0])) {
    if (b <= cursor || a >= start + length) continue;
    if (a > cursor) spans.push({ from: -(cursor - start), to: -(a - start) });
    cursor = Math.max(cursor, b);
  }
  if (cursor < start + length) spans.push({ from: -(cursor - start), to: -length });
  return spans;
}

const covered = (z: number, spans: Span[]) => spans.some((sp) => z <= sp.from && z >= sp.to);

/** Pavements broken at side streets, crossings, lamps every 27 m and street trees between. */
export function planAvenue(
  start: number,
  length: number,
  junctions: Junction[],
  crossings: number[],
): AvenuePlan {
  const box = (j: Junction): [number, number] => [j.s - JUNCTION_HALF, j.s + JUNCTION_HALF];
  const open = subtract(start, length, junctions.map(box));
  const walks = ([1, -1] as const).map((side) => ({
    side,
    spans: subtract(start, length, junctions.filter((j) => j.side !== -side).map(box)),
  }));
  const local = (s: number) => -(s - start);
  const within = (s: number) => s >= start && s < start + length;
  const lone = crossings.filter((c) => junctions.every((j) => Math.abs(j.s - c) > 18));
  const zebraS = junctions.flatMap((j) => [j.s - ZEBRA_OFFSET, j.s + ZEBRA_OFFSET]);
  const zebras = [...zebraS, ...lone].filter(within).map(local);
  const stops = [...junctions.map((j) => j.s - ZEBRA_OFFSET), ...lone]
    .map((s) => s - 3.2)
    .filter(within)
    .map(local);
  const lamps: Spot[] = [];
  const trees: Spot[] = [];
  const clear = (z: number, spans: Span[], margin: number) =>
    covered(z + margin, spans) && covered(z - margin, spans);
  for (const { side, spans } of walks) {
    const curb = side === 1 ? ROAD.right : ROAD.left;
    for (let s = Math.ceil(start / LAMP_EVERY) * LAMP_EVERY; s < start + length; s += LAMP_EVERY) {
      const [lampZ, treeZ] = [local(s), local(s + LAMP_EVERY / 2)];
      if (clear(lampZ, spans, 1)) lamps.push({ x: curb + side * 0.6, z: lampZ, side });
      if (within(s + LAMP_EVERY / 2) && clear(treeZ, spans, 2.5)) {
        trees.push({ x: curb + side * 1.4, z: treeZ, side });
      }
    }
  }
  const signals = junctions.filter((j) => within(j.s)).map((j) => local(j.s));
  return { open, walks, zebras, stops, lamps, trees, signals };
}
