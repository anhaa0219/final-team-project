// Street dimensions (metres) and a deterministic plan for each city block.
// x: across the street (+ right), z: along it (- ahead). The hero car drives at x ≈ 0.

// Two lanes each way plus a curb-side bus lane on our side, which keeps the chase camera over
// asphalt instead of in the trees and lamp posts.
export const ROAD = { left: -10.5, right: 7, centre: -3.5, busLane: 3.5 };
export const SIDEWALK = 6;
export const CURB = 0.16;
export const FRONT = { right: ROAD.right + SIDEWALK, left: ROAD.left - SIDEWALK }; // building line
export const BLOCK = { length: 100, frontage: 82 }; // the last 18 m are a cross street
export const BLOCK_COUNT = 4;
export const CITY_LOOP = BLOCK.length * BLOCK_COUNT;

export const FLOOR = 3.3;
export const SHOP_HEIGHT = 4.6;
export const FACADE_TILE = { width: 28, height: 8 * FLOOR, bays: 8 }; // one facade texture
export const STYLE_COUNT = 4; // brick, plaster, concrete, glass

export type Building = {
  side: 1 | -1;
  x: number; // centre
  z: number; // centre, relative to the block start
  width: number; // along the street
  depth: number;
  height: number; // above the shop floor
  style: number;
  shop: number; // storefront variant 0 | 1
  u: number; // facade offset in bays, so neighbours don't repeat
  v: number;
};
export type Spot = { x: number; z: number; side: 1 | -1 };
export type BlockPlan = { buildings: Building[]; lamps: Spot[]; trees: Spot[] };

export function seeded(seed: number) {
  let value = (Math.abs(Math.floor(seed)) % 2147483646) + 1; // any seed, always positive
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

const STYLE_FLOORS: [number, number][] = [
  [3, 7], // brick: low to mid-rise
  [2, 6], // plaster
  [5, 12], // concrete
  [8, 18], // glass towers
];

function planSide(side: 1 | -1, random: () => number): Building[] {
  const buildings: Building[] = [];
  let start = -0.6;
  while (start > -BLOCK.frontage + 8) {
    const width = Math.min(12 + Math.floor(random() * 4) * 3.5, BLOCK.frontage + start - 0.6);
    const style = Math.floor(random() * STYLE_COUNT);
    const [low, high] = STYLE_FLOORS[style];
    const floors = low + Math.floor(random() * (high - low + 1));
    const depth = 16 + random() * 10;
    const front = side === 1 ? FRONT.right : FRONT.left;
    buildings.push({
      side,
      x: front + (side * depth) / 2,
      z: start - width / 2,
      width,
      depth,
      height: floors * FLOOR,
      style,
      shop: random() < 0.5 ? 0 : 1,
      u: Math.floor(random() * 8),
      v: Math.floor(random() * 8),
    });
    start -= width + (random() < 0.3 ? 0.4 : 0);
  }
  return buildings;
}

/** Same seed, same block: buildings on both sides, lamps every 27 m, trees between them. */
export function planBlock(seed: number): BlockPlan {
  const random = seeded(seed * 7919 + 13);
  const buildings = [...planSide(1, random), ...planSide(-1, random)];
  const lamps: Spot[] = [];
  const trees: Spot[] = [];
  for (const side of [1, -1] as const) {
    const curb = side === 1 ? ROAD.right : ROAD.left;
    for (let z = -6; z > -BLOCK.frontage + 4; z -= 27) {
      lamps.push({ x: curb + side * 0.6, z, side });
      trees.push({ x: curb + side * 1.4, z: z - 13.5, side });
    }
  }
  return { buildings, lamps, trees };
}
