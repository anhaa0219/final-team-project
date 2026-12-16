// Point queries on the built map: is it asphalt, which lane, what speed limit.
import type { Cell, Dir, SideStrip, Tile } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import {
  boxHalfOf,
  cellAt,
  cellCentre,
  cellKey,
  LANE_WIDTH,
  laneCount,
  lanesOf,
  neighbour,
  opposite,
  SIDE_STRIP_M,
} from './geometry';

/** A lane under a point: `index` 0 = rightmost of `lanes` for traffic going `dir`, -1 = the side
 *  strip; `shared` = the middle lane of a three-lane road, both directions' to use. */
export type LaneSpot = {
  dir: Dir;
  index: number;
  lanes: number;
  strip?: SideStrip;
  shared?: boolean;
  bus?: boolean; // a lane kept for route buses
};

export function onAsphalt(map: RoadMap, x: number, z: number, margin: number): boolean {
  return map.asphalt.some(
    (rect) =>
      x >= rect.minX - margin &&
      x <= rect.maxX + margin &&
      z >= rect.minZ - margin &&
      z <= rect.maxZ + margin,
  );
}

/** The road a point near a junction belongs to: the arm it is on (a junction has no lanes). */
function roadNear(map: RoadMap, tile: Tile, cell: Cell, dx: number, dz: number): Tile | null {
  if (tile.kind === 'road') return tile;
  const half = boxHalfOf(tile);
  if (Math.abs(dx) <= half && Math.abs(dz) <= half) return null;
  const arm: Dir = Math.abs(dz) > Math.abs(dx) ? (dz < 0 ? 'n' : 's') : dx > 0 ? 'e' : 'w';
  return map.byCell.get(cellKey(neighbour(cell, arm))) ?? tile;
}

/** The lane under (x, z), or null off the road and inside a junction box. */
export function laneAt(map: RoadMap, x: number, z: number): LaneSpot | null {
  const cell = cellAt(x, z);
  const tile = map.byCell.get(cellKey(cell));
  if (!tile) return null;
  const centre = cellCentre(cell);
  const dx = x - centre.x;
  const dz = z - centre.z;
  const road = roadNear(map, tile, cell, dx, dz);
  if (!road) return null;
  const isNs = tile.kind === 'road' ? tile.axis === 'ns' : Math.abs(dz) > Math.abs(dx);
  const plain = road.kind === 'road' && tile.kind === 'road' ? road : null;
  const half = lanesOf(tile) * LANE_WIDTH;
  const strip = plain?.side ? SIDE_STRIP_M : 0;
  const lateral = isNs ? dx : dz; // + is right of northbound (+x) and of eastbound (+z)
  if (Math.abs(lateral) > half + strip) return null;
  const ref: Dir = isNs ? 'n' : 'e';
  const oneWay = road.kind === 'road' ? road.oneWay : undefined;
  const dir = oneWay ?? (lateral > 0 ? ref : opposite(ref));
  const right = oneWay ? (oneWay === ref ? lateral : -lateral) : Math.abs(lateral) - half;
  const lanes = laneCount(
    road.kind === 'road' && tile.kind === 'cross' ? { ...road, lanes: tile.lanes } : road,
  );
  if (Math.abs(oneWay ? right : Math.abs(lateral)) > half) {
    return { dir, index: -1, lanes, strip: plain?.side };
  }
  if (road.middle && Math.abs(lateral) < LANE_WIDTH / 2)
    return { dir, index: 1, lanes, shared: true };
  const fromRight = oneWay ? half - right : -right; // metres from the right edge of `dir`'s half
  const index = road.middle ? 0 : Math.min(lanes - 1, Math.floor(fromRight / LANE_WIDTH));
  const bus = road.kind === 'road' && road.busLane !== undefined && index === 0;
  return bus ? { dir, index, lanes, bus } : { dir, index, lanes };
}

/** The minimum speed here, if the tile has one. */
export function minimumAt(map: RoadMap, x: number, z: number): number | null {
  const tile = map.byCell.get(cellKey(cellAt(x, z)));
  return (tile?.kind === 'road' && tile.minKmh) || null;
}

export function limitAt(map: RoadMap, x: number, z: number): number {
  const tile = map.byCell.get(cellKey(cellAt(x, z)));
  if (tile?.kind === 'road' && tile.laneLimits) {
    const spot = laneAt(map, x, z);
    const own = spot && spot.index >= 0 ? tile.laneLimits[spot.index] : undefined;
    if (own) return own; // a sign over this lane
  }
  return (tile?.kind === 'road' && tile.limitKmh) || map.defaultLimitKmh;
}
