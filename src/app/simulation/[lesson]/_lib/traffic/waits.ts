// Reasons a careful driver waits that are not a car ahead or a junction rule: oncoming traffic
// before going round an obstacle, traffic in the lane it pulls into, and no room past a junction,
// zebra or level crossing (it must not stop on them).
import { headingDelta } from '../cabin';
import { LANE_CHANGE_M, pointAlong, projectOnPath } from '../map/route';
import { laneAt } from '../map/surface';
import type { Agent } from './driver';
import { waitsForClimber } from './hills';
import type { World } from './world';

const ONCOMING_REACH_M = 70;
const MERGE_BEHIND_M = 45;
const MERGE_WINDOW_S = 4;
const ROOM_PAST_M = 7; // a car length and a gap beyond the place it must not stop on
const QUEUE_SPEED = 1.5;

function others(world: World, agent: Agent): Agent[] {
  return [world.player, ...world.agents].filter((o) => o !== agent && o.active && !o.done);
}

/** Before pulling into the oncoming lane round an obstacle: is anyone coming the other way? */
export function oncomingBlocksPass(world: World, agent: Agent): boolean {
  const pass = agent.route.pass;
  if (!pass || agent.passFirst || !agent.style.yields) return false;
  if (agent.along > pass[0] + 1 || pass[0] - agent.along > 40) return false;
  const front = agent.along + agent.halfLength;
  return others(world, agent).some((other) => {
    if (other.speed < 0.5) return false; // waiting itself, or parked
    if (waitsForClimber(world, other, agent)) return false; // going down a hill, it waits
    const hit = projectOnPath(agent.path, other.x, other.z, front - 5, pass[1] + ONCOMING_REACH_M);
    if (hit.distance > 5.5) return false;
    const heading = pointAlong(agent.path, hit.along).heading;
    return Math.cos(headingDelta(heading, other.heading)) < -0.5;
  });
}

/** Where `other` is along the agent's path; one behind the path's start is measured straight back
 *  from it (a car pulling out from the kerb looks back past where its route begins). */
function alongPath(agent: Agent, other: Agent, fromM: number, toM: number) {
  const hit = projectOnPath(agent.path, other.x, other.z, fromM, toM);
  const start = pointAlong(agent.path, 0);
  const forward = { x: Math.sin(start.heading), z: -Math.cos(start.heading) };
  const ahead = (other.x - start.x) * forward.x + (other.z - start.z) * forward.z;
  if (ahead >= 0 || ahead < fromM) return hit;
  const lateral = (other.x - start.x) * -forward.z + (other.z - start.z) * forward.x;
  return { distance: Math.abs(lateral), along: ahead };
}

/** Both swap lanes at once: the one on the left (moving right) gives way to the one on its right,
 *  so a road user moving left does not wait for it. Pulling out from the kerb never counts. */
function givesWayToMe(agent: Agent, other: Agent): boolean {
  const mine = agent.route.laneChange;
  const theirs = other.route.laneChange;
  const myLane = agent.route.lane ?? 0;
  if (!mine || !theirs || myLane < 0 || mine.lane <= myLane) return false;
  return theirs.lane === myLane && other.along < theirs.afterM + LANE_CHANGE_M;
}

/** Before moving across into another lane (or off the kerb): is someone coming in that lane? */
export function laneBlocksMerge(world: World, agent: Agent): boolean {
  const change = agent.route.laneChange;
  if (!change || !agent.style.yields) return false;
  if (agent.along > change.afterM + 1 || change.afterM - agent.along > 30) return false;
  const here = pointAlong(agent.path, agent.along);
  return others(world, agent).some((other) => {
    if (Math.cos(headingDelta(here.heading, other.heading)) < 0.5) return false;
    const spot = laneAt(world.map, other.x, other.z);
    if (!spot || spot.index !== change.lane || givesWayToMe(agent, other)) return false;
    const hit = alongPath(agent, other, agent.along - MERGE_BEHIND_M, agent.along + 12);
    if (hit.distance > 6) return false;
    const behind = agent.along - hit.along;
    if (behind < agent.halfLength + other.halfLength + 2) return true; // alongside
    return other.speed > 0.5 && behind / Math.max(other.speed - agent.speed, 0.5) < MERGE_WINDOW_S;
  });
}

/** Is the road just past `endM` (metres along the agent's path) taken by a standing queue? */
function noRoomPast(world: World, agent: Agent, endM: number): boolean {
  return others(world, agent).some((other) => {
    if (other.speed > QUEUE_SPEED) return false;
    const hit = projectOnPath(agent.path, other.x, other.z, endM - 2, endM + ROOM_PAST_M);
    return hit.distance < 1.6 && hit.along - other.halfLength < endM + ROOM_PAST_M;
  });
}

/** Distance from the front to where it waits so as not to stop in a junction or on a zebra. */
export function keepClearGap(world: World, agent: Agent): number | null {
  if (!agent.style.keepsClear) return null;
  const front = agent.along + agent.halfLength;
  const next = agent.path.crossings.find((c) => front < c.stopM + 0.5);
  if (next && next.stopM - front < 40 && noRoomPast(world, agent, next.endM)) {
    return next.stopM - front;
  }
  for (const zebra of agent.crosswalks) {
    const depth = world.map.crosswalks[zebra.index].depth;
    const near = zebra.along - depth / 2 - 1;
    if (near < front - 0.5 || near - front > 40) continue;
    if (noRoomPast(world, agent, zebra.along + depth / 2)) return near - front;
  }
  return null;
}

const SLOW_BEFORE_M = 15; // the slow stretch starts this far before a standing vehicle's tail
const SLOW_SIDE_M = 8; // …if it stands this close to the path (its lane, the kerb, the shoulder)
const SLOW_MARGIN_KMH = 4; // careful drivers aim a little under the asked speed
const SLOW_BRAKE = 1.2;

/** Stretches of `path` (front metres) to drive no faster than `kmh`: past a standing vehicle with
 *  `slowPastKmh` (a police car stopped with beacons, a school bus with hazard lights). */
export function slowStretches(
  world: World,
  path: Agent['path'],
  me: Agent,
): Array<{ fromM: number; toM: number; kmh: number }> {
  return world.agents.flatMap((other) => {
    if (other === me || other.slowPastKmh === null || !other.active || other.done) return [];
    if (other.speed > 0.5) return [];
    const hit = projectOnPath(path, other.x, other.z);
    if (hit.distance > SLOW_SIDE_M) return [];
    const fromM = hit.along - other.halfLength - SLOW_BEFORE_M;
    return [{ fromM, toM: hit.along + other.halfLength, kmh: other.slowPastKmh }];
  });
}

/** Cruise cap (m/s) so the agent is down to the asked speed when a slow stretch begins. */
export function slowPastCap(world: World, agent: Agent): number {
  const front = agent.along + agent.halfLength;
  let cap = Infinity;
  for (const stretch of slowStretches(world, agent.path, agent)) {
    if (front > stretch.toM) continue;
    const slow = Math.max(stretch.kmh - SLOW_MARGIN_KMH, 5) / 3.6;
    const toStart = Math.max(0, stretch.fromM - front);
    cap = Math.min(cap, Math.sqrt(slow * slow + 2 * SLOW_BRAKE * toStart));
  }
  return cap;
}
