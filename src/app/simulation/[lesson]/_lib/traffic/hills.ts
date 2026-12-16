// A steep hill with an obstacle on it: whoever drives down gives way to the one coming up round
// the obstacle, whichever lane the obstacle stands in (ЗХД: эгц өгсүүр, уруугийн хэсэг).
import { cellAt, cellKey, nearestDir } from '../map/geometry';
import { gradeFor } from '../map/hillSigns';
import { pointAlong, projectOnPath, type RoutePath } from '../map/route';
import type { Agent } from './driver';
import type { World } from './world';

const SEARCH_M = 160; // how far ahead on its own path a driver looks for such a pass
const SAME_ROAD_M = 6; // the pass runs this close to the path: the same road, the other lane
const COMING_M = 60; // the climber is this close to pulling out: it is coming (default)
const WAIT_BEFORE_M = 6; // the one going down stops this far before the stretch

/** The stretch of `path` (metres) where `climber` goes round its obstacle, if `path` drops there. */
export type UphillPass = { climber: Agent; fromM: number; toM: number };

/** Every pass of a climber (the player too) still to come or under way that meets `path` going
 *  downhill. */
export function uphillPasses(
  world: World,
  path: RoutePath,
  frontM: number,
  comingM = COMING_M,
): UphillPass[] {
  return [world.player, ...world.agents].flatMap((climber) => {
    const pass = climber.route.pass;
    if (!pass || !climber.active || climber.done || climber.along > pass[1]) return [];
    if (climber.along < pass[0] - comingM) return [];
    const ends = pass.map((m) => {
      const spot = pointAlong(climber.path, m);
      return projectOnPath(path, spot.x, spot.z, frontM - 10, frontM + SEARCH_M);
    });
    if (ends.some((end) => end.distance > SAME_ROAD_M)) return [];
    const [fromM, toM] = [
      Math.min(ends[0].along, ends[1].along),
      Math.max(...ends.map((e) => e.along)),
    ];
    const start = pointAlong(path, fromM);
    const tile = world.map.byCell.get(cellKey(cellAt(start.x, start.z)));
    const isDown = tile?.kind === 'road' && gradeFor(tile, nearestDir(start.heading)) < 0;
    return isDown && fromM < toM ? [{ climber, fromM, toM }] : [];
  });
}

/** The pass of `climber` that `agent` (going down) will still stop before, if any. */
function waitFor(world: World, agent: Agent, climber?: Agent): UphillPass | undefined {
  if (!agent.style.yields) return undefined;
  const front = agent.along + agent.halfLength;
  return uphillPasses(world, agent.path, front).find(
    (pass) =>
      pass.climber !== agent &&
      (climber === undefined || pass.climber === climber) &&
      pass.fromM - WAIT_BEFORE_M > front - 0.5,
  );
}

/** Distance from the front to where a driver going down waits for a climber's pass, or null. */
export function uphillWaitGap(world: World, agent: Agent): number | null {
  const wait = waitFor(world, agent);
  return wait ? wait.fromM - WAIT_BEFORE_M - (agent.along + agent.halfLength) : null;
}

/** Will `other`, going down, stop for `climber` going round its obstacle (so it need not wait)? */
export function waitsForClimber(world: World, other: Agent, climber: Agent): boolean {
  return waitFor(world, other, climber) !== undefined;
}
