// Waiting for others before a manoeuvre that has no junction rule behind it: someone overtaking
// you, turning back mid-block, backing up. The careful driver waits; the judge uses the same tests.
import { headingDelta } from '../cabin';
import type { Dir } from '@/lib/simLevels/types';
import { nearestDir, opposite } from '../map/geometry';
import { laneAt } from '../map/surface';
import type { Agent } from './driver';
import type { World } from './world';

const BEHIND_M = 30; // an overtaker this far behind is already coming
const AHEAD_M = 15; // …and still counts until this far ahead
const MOVING_MS = 0.5;
const COMING_MS = 1; // slower is a queue creeping up, not someone coming
const APPROACH_M = 45; // turning back or reversing: anyone moving towards the car this close
const U_TURN_LEAD_M = 45;
const WAIT_REACH_M = 100; // the careful driver looks further than the judge asks

type Pose = { x: number; z: number; heading: number };

function others(world: World, self: Agent | null): Agent[] {
  return [world.player, ...world.agents].filter(
    (other) => other !== self && other.kind !== 'player' && other.active && !other.done,
  );
}

/** Someone going our way (`roadDir`) in the oncoming lane, from `BEHIND_M` behind to `AHEAD_M`
 *  ahead: overtaking us. */
export function overtakerNear(
  world: World,
  self: Agent | null,
  pose: Pose,
  roadDir: Dir,
): Agent | null {
  for (const other of others(world, self)) {
    if (other.speed < MOVING_MS) continue;
    if (Math.cos(headingDelta(pose.heading, other.heading)) < 0.7) continue;
    const spot = laneAt(world.map, other.x, other.z);
    if (!spot || spot.shared || spot.dir !== opposite(roadDir)) continue;
    const ahead = aheadOf(pose, other);
    if (ahead > -BEHIND_M && ahead < AHEAD_M) return other;
  }
  return null;
}

/** How far `other` is ahead of the car (negative: behind it). */
export function aheadOf(pose: Pose, other: { x: number; z: number }): number {
  const forward = { x: Math.sin(pose.heading), z: -Math.cos(pose.heading) };
  return (other.x - pose.x) * forward.x + (other.z - pose.z) * forward.z;
}

/** Before pulling out to pass: is someone behind already overtaking us? */
export function overtakerBlocksPass(world: World, agent: Agent): boolean {
  const pass = agent.route.pass;
  if (!pass || !agent.style.yields || !world.level.rules.includes('beingPassed')) return false;
  if (agent.along > pass[0] + 1 || pass[0] - agent.along > 40) return false;
  return overtakerNear(world, agent, agent, nearestDir(agent.heading)) !== null;
}

/** Someone moving towards the car (closing in) within `reachM`. */
export function approaching(
  world: World,
  self: Agent | null,
  pose: Pose,
  reachM = APPROACH_M,
): Agent | null {
  for (const other of others(world, self)) {
    if (other.speed < COMING_MS) continue;
    const [dx, dz] = [pose.x - other.x, pose.z - other.z];
    if (Math.hypot(dx, dz) > reachM) continue;
    const velocity = { x: Math.sin(other.heading), z: -Math.cos(other.heading) };
    if (velocity.x * dx + velocity.z * dz > 0) return other;
  }
  return null;
}

/** Before turning back mid-block (levels that check it): wait while anyone is coming. */
export function uTurnBlocked(world: World, agent: Agent): boolean {
  const atM = agent.route.uTurnAtM;
  if (atM === undefined || !agent.style.yields) return false;
  if (!world.level.rules.includes('yieldUTurn')) return false;
  if (agent.along > atM + 0.5 || atM - agent.along > U_TURN_LEAD_M) return false;
  return approaching(world, agent, agent, WAIT_REACH_M) !== null;
}
