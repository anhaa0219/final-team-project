// The polyline a road user drives: lanes, junction connectors and an optional lane change.
import type { Dir, RouteDef } from '@/lib/simLevels/types';
import { backedPath } from './backInto';
import { crossIdOf, type Movement, type RoadMap } from './buildMap';
import {
  boxHalfOf,
  CROSSWALK_DEPTH,
  STOP_GAP,
  cellCentre,
  cellKey,
  laneOffset,
  laneCount,
  lanesOf,
  neighbour,
  offsetPoint,
  opposite,
  TILE,
  turnTo,
  type Point,
} from './geometry';
import { againstRingPoints } from './ring';

export type RouteCrossing = {
  movement: Movement;
  connectorId: string;
  fromLane: number;
  stopM: number; // where the front stops: the stop line
  startM: number; // entering the junction box
  endM: number; // leaving it
};

export type RoutePath = {
  points: Point[];
  cumulative: number[]; // distance along the path at each point
  length: number;
  crossings: RouteCrossing[];
  backing?: [number, number]; // the stretch driven backwards (the car faces against the path)
};

const SAMPLE_M = 5;
export const LANE_CHANGE_M = 25;
const MAX_CELLS = 200;
const U_TURN_STEPS = 10;

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/** 0 in the own lane, 1 fully in the oncoming lane: pulls out at `from`, is back by `to`. */
function passShare(along: number, [from, to]: [number, number]): number {
  return smoothstep((along - from) / LANE_CHANGE_M) - smoothstep((along - to) / LANE_CHANGE_M + 1);
}

/** Half a circle round the centre line at `s`: from this lane to the same lane the other way. */
function uTurnArc(centre: Point, dir: Dir, s: number, radius: number): Point[] {
  return Array.from({ length: U_TURN_STEPS + 1 }, (_, i) => {
    const angle = (Math.PI * i) / U_TURN_STEPS;
    return offsetPoint(centre, dir, s + radius * Math.sin(angle), radius * Math.cos(angle));
  });
}

export function routePath(map: RoadMap, route: RouteDef): RoutePath {
  return route.backInto ? backedPath(map, route, drivenPath) : drivenPath(map, route);
}

function drivenPath(map: RoadMap, route: RouteDef): RoutePath {
  const points: Point[] = [];
  const cumulative: number[] = [];
  const crossings: RouteCrossing[] = [];
  const turns = [...(route.turns ?? [])];
  let change = route.laneChange ?? null;
  let { at: cell, dir } = route;
  let lane = route.lane ?? 0;
  let uTurnAtM = route.uTurnAtM ?? null;
  let resumeS: number | null = null;

  const along = () => cumulative.at(-1) ?? 0;
  const push = (point: Point) => {
    const last = points.at(-1);
    const step = last ? Math.hypot(point.x - last.x, point.z - last.z) : 0;
    if (last && step < 0.01) return;
    points.push(point);
    cumulative.push(along() + step);
  };

  for (let guard = 0; guard < MAX_CELLS; guard++) {
    const tile = map.byCell.get(cellKey(cell));
    if (!tile) break;
    const centre = cellCentre(cell);
    const lanes = lanesOf(tile);
    if (tile.kind === 'road') lane = Math.min(lane, laneCount(tile) - 1); // a one-way road has more
    if (tile.kind === 'road') {
      const tileStart = along();
      const first: number = resumeS ?? -TILE / 2;
      resumeS = null;
      for (let s: number = first; s <= TILE / 2 + 1e-6; s += SAMPLE_M) {
        const at = tileStart + s - first;
        if (uTurnAtM !== null && at >= uTurnAtM) {
          uTurnArc(centre, dir, s, laneOffset(lanes, lane)).forEach(push);
          uTurnAtM = null;
          resumeS = -s;
          dir = opposite(dir); // the arc ends in the same lane index, the other way
          break;
        }
        let offset = laneOffset(lanes, lane);
        if (change) {
          const t = smoothstep((at - change.afterM) / LANE_CHANGE_M);
          offset += (laneOffset(lanes, change.lane) - offset) * t;
          if (t >= 1) {
            lane = change.lane;
            change = null;
          }
        }
        // passing: into the oncoming lane, or on a three-lane road into the shared middle one
        const passBy = tile.middle ? laneOffset(lanes, lane) : 2 * laneOffset(lanes, lane);
        if (route.pass) offset -= passBy * passShare(at, route.pass);
        push(offsetPoint(centre, dir, s, offset));
      }
      if (resumeS !== null) continue; // turned back: the rest of this tile the other way
    } else {
      const half = boxHalfOf(tile);
      const turn = turns.shift() ?? 'straight';
      // passing straight through a box (a driveway): stays out in the oncoming lane
      const pass = turn === 'straight' ? route.pass : undefined;
      const passBy = (tile.middle ? 1 : 2) * laneOffset(lanes, lane);
      const swerve = (point: Point): Point => {
        const last = points.at(-1);
        const at = along() + (last ? Math.hypot(point.x - last.x, point.z - last.z) : 0);
        return pass ? offsetPoint(point, dir, 0, -passBy * passShare(at, pass)) : point;
      };
      push(swerve(offsetPoint(centre, dir, -TILE / 2, laneOffset(lanes, lane))));
      push(swerve(offsetPoint(centre, dir, -half, laneOffset(lanes, lane))));
      const crossId = crossIdOf(tile);
      const connector = map.connectors.find(
        (c) => c.crossId === crossId && c.from === dir && c.turn === turn && c.fromLane === lane,
      );
      if (!connector) break; // no road that way: the route ends at the junction
      const startM = along();
      const against = { from: lane, to: connector.toLane }; // the wrong way round a roundabout
      const isAgainst = route.againstRing === true && tile.round === true;
      (isAgainst
        ? againstRingPoints(tile, dir, turnTo(dir, turn), against)
        : connector.points
      ).forEach((point) => push(swerve(point)));
      const lineGap = tile.crosswalks ? CROSSWALK_DEPTH + STOP_GAP : STOP_GAP;
      crossings.push({
        movement: { crossId, from: dir, turn },
        connectorId: connector.id,
        fromLane: lane,
        stopM: startM - lineGap,
        startM,
        endM: along(),
      });
      dir = turnTo(dir, turn);
      lane = connector.toLane;
      push(swerve(offsetPoint(centre, dir, TILE / 2, laneOffset(lanes, lane))));
    }
    cell = neighbour(cell, dir);
  }
  return { points, cumulative, length: along(), crossings };
}

/** First point index from 1 whose distance along the path reaches `distance` (else the last). */
function indexAt({ cumulative }: RoutePath, distance: number): number {
  let low = 1;
  let high = Math.max(1, cumulative.length - 1);
  while (low < high) {
    const middle = (low + high) >> 1;
    if (cumulative[middle] < distance) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** Position and heading `distance` metres along the path (clamped to its ends). */
export function pointAlong(path: RoutePath, distance: number): Point & { heading: number } {
  const { points, cumulative } = path;
  const d = Math.max(0, Math.min(path.length, distance));
  const i = indexAt(path, d);
  const a = points[i - 1];
  const b = points[i] ?? a;
  const span = cumulative[i] - cumulative[i - 1] || 1;
  const t = (d - cumulative[i - 1]) / span;
  return {
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    heading: Math.atan2(b.x - a.x, -(b.z - a.z)),
  };
}

/** Closest point of the path to (x, z), searching only between `fromM` and `toM` along it. */
export function projectOnPath(
  path: RoutePath,
  x: number,
  z: number,
  fromM = 0,
  toM = Infinity,
): { distance: number; along: number } {
  let best = { distance: Infinity, along: 0 };
  for (let i = indexAt(path, fromM); i < path.points.length; i++) {
    if (path.cumulative[i] < fromM) continue;
    if (path.cumulative[i - 1] > toM) break;
    const a = path.points[i - 1];
    const b = path.points[i];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const lengthSq = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lengthSq));
    const distance = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
    const along = path.cumulative[i - 1] + t * Math.sqrt(lengthSq);
    if (distance < best.distance && along >= fromM && along <= toM) best = { distance, along };
  }
  return best;
}
