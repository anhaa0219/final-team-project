// Point queries on the built map: is it asphalt, which lane, what speed limit.
import type { Dir } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import { boxHalf, cellAt, cellCentre, cellKey, LANE_WIDTH, lanesOf } from './geometry';

export type LaneSpot = { dir: Dir; index: number; lanes: number };

export function onAsphalt(map: RoadMap, x: number, z: number, margin: number): boolean {
  return map.asphalt.some(
    (rect) =>
      x >= rect.minX - margin &&
      x <= rect.maxX + margin &&
      z >= rect.minZ - margin &&
      z <= rect.maxZ + margin,
  );
}

/** The lane under (x, z), or null off the road and inside a junction box. */
export function laneAt(map: RoadMap, x: number, z: number): LaneSpot | null {
  const cell = cellAt(x, z);
  const tile = map.byCell.get(cellKey(cell));
  if (!tile) return null;
  const centre = cellCentre(cell);
  const lanes = lanesOf(tile);
  const dx = x - centre.x;
  const dz = z - centre.z;
  let isNs = tile.kind === 'road' && tile.axis === 'ns';
  if (tile.kind === 'cross') {
    const half = boxHalf(lanes);
    if (Math.abs(dx) <= half && Math.abs(dz) <= half) return null;
    isNs = Math.abs(dz) > Math.abs(dx);
  }
  const lateral = isNs ? dx : dz; // + is right of northbound (+x) and of eastbound (+z)
  if (Math.abs(lateral) > lanes * LANE_WIDTH) return null;
  const dir: Dir = isNs ? (lateral > 0 ? 'n' : 's') : lateral > 0 ? 'e' : 'w';
  const fromAxis = Math.min(lanes - 1, Math.floor(Math.abs(lateral) / LANE_WIDTH));
  return { dir, index: lanes - 1 - fromAxis, lanes };
}

/** The minimum speed here, if the tile has one. */
export function minimumAt(map: RoadMap, x: number, z: number): number | null {
  const tile = map.byCell.get(cellKey(cellAt(x, z)));
  return (tile?.kind === 'road' && tile.minKmh) || null;
}

export function limitAt(map: RoadMap, x: number, z: number): number {
  const tile = map.byCell.get(cellKey(cellAt(x, z)));
  return (tile?.kind === 'road' && tile.limitKmh) || map.defaultLimitKmh;
}
