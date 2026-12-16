// Backing into a side road or a yard: the route up to where the car stops, a reversing arc round
// the corner and straight on into the road, then maybe the drive back out of it.
import type { RouteDef } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import type { Point } from './geometry';
import type { RouteCrossing, RoutePath } from './route';

const ARC_STEPS = 12;
const STRAIGHT_STEP_M = 2;

type Build = (map: RoadMap, route: RouteDef) => RoutePath;

/** Position and unit direction `distance` metres along a polyline. */
function poseAt(path: RoutePath, distance: number): { point: Point; forward: Point } {
  const { points, cumulative } = path;
  let i = 1;
  while (i < points.length - 1 && cumulative[i] < distance) i++;
  const [a, b] = [points[i - 1], points[i]];
  const span = cumulative[i] - cumulative[i - 1] || 1;
  const t = Math.max(0, Math.min(1, (distance - cumulative[i - 1]) / span));
  const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return {
    point: { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t },
    forward: { x: (b.x - a.x) / length, z: (b.z - a.z) / length },
  };
}

/** Distance along `path` of its point nearest to `target`. */
function nearestAlong(path: RoutePath, target: Point): number {
  let best = { distance: Infinity, along: 0 };
  for (let i = 1; i < path.points.length; i++) {
    const [a, b] = [path.points[i - 1], path.points[i]];
    const [dx, dz] = [b.x - a.x, b.z - a.z];
    const lengthSq = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((target.x - a.x) * dx + (target.z - a.z) * dz) / lengthSq));
    const distance = Math.hypot(target.x - (a.x + dx * t), target.z - (a.z + dz * t));
    if (distance < best.distance) {
      best = { distance, along: path.cumulative[i - 1] + t * Math.sqrt(lengthSq) };
    }
  }
  return best.along;
}

export function backedPath(map: RoadMap, route: RouteDef, build: Build): RoutePath {
  const plan = route.backInto;
  const driven = build(map, { ...route, backInto: undefined });
  if (!plan) return driven;
  const points: Point[] = [];
  const cumulative: number[] = [];
  const push = (point: Point) => {
    const last = points.at(-1);
    const step = last ? Math.hypot(point.x - last.x, point.z - last.z) : 0;
    if (last && step < 0.01) return;
    points.push(point);
    cumulative.push((cumulative.at(-1) ?? 0) + step);
  };
  driven.points.forEach((point, i) => {
    if (driven.cumulative[i] < plan.atM) push(point);
  });
  const { point: stop, forward } = poseAt(driven, plan.atM);
  push(stop);
  const startM = cumulative.at(-1) ?? 0;
  // backwards = against the way the car faces; the side road lies to its right or left
  const back = { x: -forward.x, z: -forward.z };
  const toRight = { x: -forward.z, z: forward.x };
  const side = plan.side === 'right' ? toRight : { x: -toRight.x, z: -toRight.z };
  const r = plan.radiusM;
  const at = (alongBack: number, alongSide: number) => ({
    x: stop.x + back.x * alongBack + side.x * alongSide,
    z: stop.z + back.z * alongBack + side.z * alongSide,
  });
  for (let i = 1; i <= ARC_STEPS; i++) {
    const angle = (Math.PI / 2) * (i / ARC_STEPS);
    push(at(r * Math.sin(angle), r * (1 - Math.cos(angle))));
  }
  for (let m = STRAIGHT_STEP_M; m <= plan.deepM; m += STRAIGHT_STEP_M) push(at(r, r + m));
  push(at(r, r + plan.deepM));
  const endM = cumulative.at(-1) ?? 0;
  const crossings: RouteCrossing[] = driven.crossings.filter((c) => c.endM <= plan.atM);
  if (plan.then) {
    const out = build(map, plan.then);
    const fromM = nearestAlong(out, at(r, r + plan.deepM));
    out.points.forEach((point, i) => {
      if (out.cumulative[i] > fromM) push(point);
    });
    const shift = endM - fromM;
    crossings.push(
      ...out.crossings
        .filter((c) => c.startM > fromM)
        .map((c) => ({
          ...c,
          stopM: c.stopM + shift,
          startM: c.startM + shift,
          endM: c.endM + shift,
        })),
    );
  }
  return {
    points,
    cumulative,
    length: cumulative.at(-1) ?? 0,
    crossings,
    backing: [startM, endM],
  };
}
