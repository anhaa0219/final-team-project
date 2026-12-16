// Yellow kerb lines where the road forbids stopping (MNS markings): solid in the 5 m before a zebra,
// within 5 m of a junction and after a "no stopping" sign up to the next junction; dashed after a
// "no parking" sign. Each runs along the right kerb of the traffic it concerns.
import type { CrossTile, Dir } from '@/lib/simLevels/types';
import { isRailCrossing, mergedSigns } from './autoSigns';
import type { RoadMap } from './buildMap';
import {
  boxHalfOf,
  cellCentre,
  cellKey,
  CROSSWALK_DEPTH,
  LANE_WIDTH,
  lanesOf,
  neighbour,
  offsetPoint,
  TILE,
  type Point,
} from './geometry';

export type KerbSegment = { from: Point; to: Point; dashed: boolean };

const NO_STOP_M = 5;
const LINE_IN_M = 0.1; // line centre this far inside the asphalt edge
const DASH_M = 1; // dashed: 1 m of paint, 1 m of gap
const SIGN_AT_M = 4; // tile signs stand 4 m into their tile
const DIRS: Dir[] = ['n', 'e', 's', 'w'];

/** Paint spans along a line of `length` centred on 0: one span, or 1 m dashes with 1 m gaps. */
export function dashSpans(length: number, dashed: boolean): Array<{ at: number; long: number }> {
  if (!dashed) return [{ at: 0, long: length }];
  return Array.from({ length: Math.floor(length / (2 * DASH_M)) }, (_, i) => ({
    at: -length / 2 + DASH_M / 2 + i * 2 * DASH_M,
    long: DASH_M,
  }));
}

const kerbOffset = (lanes: number) => lanes * LANE_WIDTH - LINE_IN_M;

/** How far a junction's no-stopping area starts from its centre: the box and its zebras. */
const junctionReach = (tile: CrossTile) =>
  boxHalfOf(tile) + (tile.crosswalks ? CROSSWALK_DEPTH : 0);

function zebraLines(map: RoadMap): KerbSegment[] {
  return map.crosswalks.flatMap((zebra) => {
    if (zebra.crossId || zebra.unmarked) return []; // a junction's zebras lie inside its own 5 m
    const travels: Dir[] = zebra.axis === 'ew' ? ['n', 's'] : ['e', 'w'];
    const side = zebra.halfLength - LINE_IN_M;
    return travels.map((dir) => ({
      from: offsetPoint(zebra, dir, -zebra.depth / 2, side),
      to: offsetPoint(zebra, dir, -(zebra.depth / 2 + NO_STOP_M), side),
      dashed: false,
    }));
  });
}

function junctionLines(map: RoadMap): KerbSegment[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'cross' || isRailCrossing(map, tile)) return [];
    const centre = cellCentre(tile.at);
    const reach = junctionReach(tile);
    return DIRS.flatMap((dir) => {
      const arm = map.byCell.get(cellKey(neighbour(tile.at, dir)));
      if (arm?.kind !== 'road') return [];
      const side = kerbOffset(lanesOf(arm));
      return [side, -side].map((right) => ({
        from: offsetPoint(centre, dir, reach, right),
        to: offsetPoint(centre, dir, reach + NO_STOP_M, right),
        dashed: false,
      }));
    });
  });
}

/** From a stopping sign on to the next junction's edge, or to the end of the street. */
function signLines(map: RoadMap): KerbSegment[] {
  return [...mergedSigns(map)].flatMap(([key, signs]) => {
    const tile = map.byCell.get(key);
    if (tile?.kind !== 'road') return [];
    return signs.flatMap((sign) => {
      if (sign.type !== 'noStopping' && sign.type !== 'noParking') return [];
      const side = kerbOffset(lanesOf(tile));
      const from = offsetPoint(cellCentre(tile.at), sign.dir, -TILE / 2 + SIGN_AT_M, side);
      let last = tile.at;
      let next = map.byCell.get(cellKey(neighbour(last, sign.dir)));
      while (next?.kind === 'road' && !next.rail) {
        last = next.at;
        next = map.byCell.get(cellKey(neighbour(last, sign.dir)));
      }
      const to =
        next?.kind === 'cross'
          ? offsetPoint(cellCentre(next.at), sign.dir, -junctionReach(next), side)
          : offsetPoint(cellCentre(last), sign.dir, TILE / 2, side);
      return [{ from, to, dashed: sign.type === 'noParking' }];
    });
  });
}

export function kerbSegments(map: RoadMap): KerbSegment[] {
  return [...zebraLines(map), ...junctionLines(map), ...signLines(map)];
}

/** Length and heading of a segment, for laying a strip along it. */
export function segmentFrame({ from, to }: KerbSegment) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  return {
    x: (from.x + to.x) / 2,
    z: (from.z + to.z) / 2,
    length: Math.hypot(dx, dz),
    angle: Math.atan2(dx, dz),
  };
}
