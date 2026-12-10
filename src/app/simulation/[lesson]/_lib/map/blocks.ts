// Plain city blocks around the level's roads, never on the road or its pavement. Seeded, so a
// level always shows the same street.
import type { RoadMap } from './buildMap';
import { boxHalf, cellCentre, cellKey, LANE_WIDTH, lanesOf, TILE } from './geometry';
import { onAsphalt } from './surface';

export type Block = {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  color: string;
};

const PALETTE = ['#c9c2b6', '#a9a39a', '#d8cfc0', '#8e9399', '#b7a48f', '#cfd6dc', '#9c8f84'];
const CLEARANCE_M = 5; // pavement + a strip of ground
const MIN_SIZE_M = 6;

function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function candidates(map: RoadMap): { x: number; z: number; width: number; depth: number }[] {
  const cols = map.tiles.map((t) => t.at[0]);
  const rows = map.tiles.map((t) => t.at[1]);
  const out: { x: number; z: number; width: number; depth: number }[] = [];
  for (let col = Math.min(...cols) - 1; col <= Math.max(...cols) + 1; col++) {
    for (let row = Math.min(...rows) - 1; row <= Math.max(...rows) + 1; row++) {
      const tile = map.byCell.get(cellKey([col, row]));
      const centre = cellCentre([col, row]);
      if (!tile) {
        for (const dx of [-10, 10])
          for (const dz of [-10, 10])
            out.push({ x: centre.x + dx, z: centre.z + dz, width: 14, depth: 14 });
        continue;
      }
      const inner = tile.kind === 'cross' ? boxHalf(lanesOf(tile)) : lanesOf(tile) * LANE_WIDTH;
      const size = TILE / 2 - inner - CLEARANCE_M;
      if (size < MIN_SIZE_M) continue;
      const off = inner + CLEARANCE_M + size / 2;
      for (const side of [-1, 1]) {
        for (const along of [-10, 10]) {
          const isNs = tile.kind === 'road' && tile.axis === 'ns';
          if (tile.kind === 'cross')
            out.push({
              x: centre.x + side * off,
              z: centre.z + (along > 0 ? off : -off),
              width: size,
              depth: size,
            });
          else if (isNs)
            out.push({ x: centre.x + side * off, z: centre.z + along, width: size, depth: 16 });
          else out.push({ x: centre.x + along, z: centre.z + side * off, width: 16, depth: size });
        }
      }
    }
  }
  return out;
}

function isClear(map: RoadMap, c: { x: number; z: number; width: number; depth: number }): boolean {
  for (const fx of [-0.5, 0, 0.5]) {
    for (const fz of [-0.5, 0, 0.5]) {
      if (onAsphalt(map, c.x + fx * c.width, c.z + fz * c.depth, CLEARANCE_M)) return false;
    }
  }
  return true;
}

export function cityBlocks(map: RoadMap, seed: number): Block[] {
  const next = random(seed);
  const seen = new Set<string>();
  return candidates(map).flatMap((c) => {
    const key = `${c.x.toFixed(1)},${c.z.toFixed(1)}`;
    if (seen.has(key) || !isClear(map, c)) return [];
    seen.add(key);
    return [
      {
        ...c,
        height: 6 + Math.floor(next() * 30),
        color: PALETTE[Math.floor(next() * PALETTE.length)],
      },
    ];
  });
}
