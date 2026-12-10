// The polyline a road user drives: lanes, junction connectors and an optional lane change.
import type { RouteDef } from '@/lib/simLevels/types';
import { crossIdOf, type Movement, type RoadMap } from './buildMap';
import {
  boxHalf,
  CROSSWALK_DEPTH,
  STOP_GAP,
  cellCentre,
  cellKey,
  laneOffset,
  lanesOf,
  neighbour,
  offsetPoint,
  TILE,
  turnTo,
  type Point,
} from './geometry';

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
};

const SAMPLE_M = 5;
const LANE_CHANGE_M = 25;
const MAX_CELLS = 200;

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

export function routePath(map: RoadMap, route: RouteDef): RoutePath {
  const points: Point[] = [];
  const cumulative: number[] = [];
  const crossings: RouteCrossing[] = [];
  const turns = [...(route.turns ?? [])];
  let change = route.laneChange ?? null;
  let { at: cell, dir } = route;
  let lane = route.lane ?? 0;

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
    lane = Math.min(lane, lanes - 1);
    if (tile.kind === 'road') {
      const tileStart = along();
      for (let s = -TILE / 2; s <= TILE / 2 + 1e-6; s += SAMPLE_M) {
        let offset = laneOffset(lanes, lane);
        if (change) {
          const t = smoothstep((tileStart + s + TILE / 2 - change.afterM) / LANE_CHANGE_M);
          offset += (laneOffset(lanes, change.lane) - offset) * t;
          if (t >= 1) {
            lane = change.lane;
            change = null;
          }
        }
        push(offsetPoint(centre, dir, s, offset));
      }
    } else {
      const half = boxHalf(lanes);
      push(offsetPoint(centre, dir, -TILE / 2, laneOffset(lanes, lane)));
      push(offsetPoint(centre, dir, -half, laneOffset(lanes, lane)));
      const turn = turns.shift() ?? 'straight';
      const crossId = crossIdOf(tile);
      const connector = map.connectors.find(
        (c) => c.crossId === crossId && c.from === dir && c.turn === turn && c.fromLane === lane,
      );
      if (!connector) break; // no road that way: the route ends at the junction
      const startM = along();
      connector.points.forEach(push);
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
      push(offsetPoint(centre, dir, TILE / 2, laneOffset(lanes, lane)));
    }
    cell = neighbour(cell, dir);
  }
  return { points, cumulative, length: along(), crossings };
}

/** Position and heading `distance` metres along the path (clamped to its ends). */
export function pointAlong(path: RoutePath, distance: number): Point & { heading: number } {
  const { points, cumulative } = path;
  const d = Math.max(0, Math.min(path.length, distance));
  let i = 1;
  while (i < points.length - 1 && cumulative[i] < d) i++;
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
  for (let i = 1; i < path.points.length; i++) {
    if (path.cumulative[i] < fromM || path.cumulative[i - 1] > toM) continue;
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
