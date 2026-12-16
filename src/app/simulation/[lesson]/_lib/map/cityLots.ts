// The city around a level, in the home page's Ulaanbaatar style: building footprints for
// buildBuildings (rings in decimetres, s = −z), street trees and lamp posts on the pavements.
import type { Axis } from '@/lib/simLevels/types';
import { seeded, STYLE_COUNT, type Spot } from '@/components/backdrop/city/cityPlan';
import type { UbBuilding } from '@/components/backdrop/city/ubCity';
import type { RoadMap } from './buildMap';
import { boxHalf, cellCentre, cellKey, LANE_WIDTH, lanesOf, TILE } from './geometry';
import { inStructure } from './structures';
import { directionBoards } from './directionBoards';
import { lightPosts, signSpots, walkerPosts } from './props';
import { laneBoards, namePlates } from './roadBoards';
import { onAsphalt } from './surface';

type Lot = { minX: number; maxX: number; minZ: number; maxZ: number };
export type LampSpot = Spot & { axis: Axis };

const SETBACK_M = 6; // asphalt edge → building front (pavement + a strip)
const DEPTH_M = 14;
const POST_CLEAR_M = 2.5;
const ZEBRA_CLEAR_M = 3.5;
const COLOURS = [0xe8dcc0, 0xf0e2a8, 0xe9c9b8, 0xc9d7e2, 0xd6d3cc, 0xbfc7b4, 0xe4d6c8];

function bounds(map: RoadMap) {
  const cols = map.tiles.map((t) => t.at[0]);
  const rows = map.tiles.map((t) => t.at[1]);
  return {
    col: [Math.min(...cols) - 1, Math.max(...cols) + 1],
    row: [Math.min(...rows) - 1, Math.max(...rows) + 1],
  };
}

function roadside(map: RoadMap): Lot[] {
  return map.tiles.flatMap((tile): Lot[] => {
    const c = cellCentre(tile.at);
    const lanes = lanesOf(tile);
    if (tile.kind === 'cross') {
      const near = boxHalf(lanes) + SETBACK_M;
      const size = TILE / 2 - near + 4;
      return [-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => {
          const x = c.x + sx * (near + size / 2);
          const z = c.z + sz * (near + size / 2);
          return { minX: x - size / 2, maxX: x + size / 2, minZ: z - size / 2, maxZ: z + size / 2 };
        }),
      );
    }
    const near = lanes * LANE_WIDTH + SETBACK_M;
    return [-1, 1].flatMap((side) =>
      [-1, 1].map((half): Lot => {
        const [a, b] = half < 0 ? [-19, -1] : [1, 19];
        const [n, f] = side < 0 ? [-near - DEPTH_M, -near] : [near, near + DEPTH_M];
        return tile.axis === 'ns'
          ? { minX: c.x + n, maxX: c.x + f, minZ: c.z + a, maxZ: c.z + b }
          : { minX: c.x + a, maxX: c.x + b, minZ: c.z + n, maxZ: c.z + f };
      }),
    );
  });
}

function backfill(map: RoadMap): Lot[] {
  const { col, row } = bounds(map);
  const lots: Lot[] = [];
  for (let cl = col[0]; cl <= col[1]; cl++) {
    for (let rw = row[0]; rw <= row[1]; rw++) {
      if (map.byCell.has(cellKey([cl, rw]))) continue;
      const c = cellCentre([cl, rw]);
      for (const dx of [-10, 10])
        for (const dz of [-10, 10])
          lots.push({
            minX: c.x + dx - 8,
            maxX: c.x + dx + 8,
            minZ: c.z + dz - 8,
            maxZ: c.z + dz + 8,
          });
    }
  }
  return lots;
}

function gapTo(p: { x: number; z: number }, r: Lot): number {
  return Math.hypot(
    Math.max(r.minX - p.x, 0, p.x - r.maxX),
    Math.max(r.minZ - p.z, 0, p.z - r.maxZ),
  );
}

function overlaps(a: Lot, b: Lot): boolean {
  return a.minX < b.maxX + 1 && b.minX < a.maxX + 1 && a.minZ < b.maxZ + 1 && b.minZ < a.maxZ + 1;
}

function posts(map: RoadMap) {
  return [
    ...signSpots(map),
    ...lightPosts(map),
    ...walkerPosts(map),
    ...directionBoards(map),
    ...laneBoards(map),
    ...namePlates(map),
  ];
}

export function cityLots(map: RoadMap, seed: number): UbBuilding[] {
  const random = seeded(seed * 7919 + 17);
  const blockers = posts(map);
  const kept: Lot[] = [];
  for (const lot of [...roadside(map), ...backfill(map)]) {
    const probes = [0, 0.5, 1].flatMap((fx) =>
      [0, 0.5, 1].map((fz) => ({
        x: lot.minX + fx * (lot.maxX - lot.minX),
        z: lot.minZ + fz * (lot.maxZ - lot.minZ),
      })),
    );
    if (probes.some((p) => onAsphalt(map, p.x, p.z, 4.5) || inStructure(map, p))) continue;
    if (blockers.some((p) => gapTo(p, lot) < POST_CLEAR_M)) continue;
    if (kept.some((other) => overlaps(lot, other))) continue;
    kept.push(lot);
  }
  return kept.map((lot) => {
    const isShop = random() < 0.3;
    const height = isShop ? 70 + Math.floor(random() * 30) : 150 + Math.floor(random() * 120);
    const ring = [
      [lot.minX, lot.minZ],
      [lot.maxX, lot.minZ],
      [lot.maxX, lot.maxZ],
      [lot.minX, lot.maxZ],
    ];
    return {
      p: ring.flatMap(([x, z]) => [Math.round(x * 10), Math.round(-z * 10)]),
      h: height,
      b: 0,
      st: Math.floor(random() * STYLE_COUNT),
      c: COLOURS[Math.floor(random() * COLOURS.length)],
    };
  });
}

function nearZebra(map: RoadMap, p: { x: number; z: number }): boolean {
  return map.crosswalks.some((zebra) => {
    const along = zebra.axis === 'ew' ? Math.abs(p.x - zebra.x) : Math.abs(p.z - zebra.z);
    const across = zebra.axis === 'ew' ? Math.abs(p.z - zebra.z) : Math.abs(p.x - zebra.x);
    return along <= zebra.halfLength + ZEBRA_CLEAR_M && across <= zebra.depth / 2 + ZEBRA_CLEAR_M;
  });
}

/** Points along both pavements of every straight road piece, `offset` m from the asphalt. */
function pavementSpots(map: RoadMap, offset: number, alongs: number[]): LampSpot[] {
  const blockers = posts(map);
  return map.tiles
    .flatMap((tile) => {
      if (tile.kind !== 'road') return [];
      const c = cellCentre(tile.at);
      const reach = lanesOf(tile) * LANE_WIDTH + offset;
      return [-1, 1].flatMap((sideSign) =>
        alongs.map((along): LampSpot => {
          if (tile.axis === 'ns')
            return {
              x: c.x + sideSign * reach,
              z: c.z + along,
              side: sideSign as 1 | -1,
              axis: 'ns',
            };
          return {
            x: c.x + along,
            z: c.z + sideSign * reach,
            side: -sideSign as 1 | -1,
            axis: 'ew',
          };
        }),
      );
    })
    .filter(
      (spot) =>
        !onAsphalt(map, spot.x, spot.z, 1.5) &&
        onAsphalt(map, spot.x, spot.z, 4) &&
        !nearZebra(map, spot) &&
        blockers.every((p) => Math.hypot(p.x - spot.x, p.z - spot.z) >= POST_CLEAR_M),
    );
}

export function streetTrees(map: RoadMap, seed: number): Spot[] {
  const random = seeded(seed * 31 + 3);
  const street = pavementSpots(map, 2.6, [-15, -5, 5, 15]).filter(() => random() < 0.85);
  return [...street, ...(map.parking?.trees ?? []).map((tree) => ({ ...tree, side: 1 as const }))];
}

export function streetLamps(map: RoadMap): LampSpot[] {
  return pavementSpots(map, 1.8, [-10, 10]);
}
