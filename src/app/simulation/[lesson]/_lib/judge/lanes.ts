// Rules about lanes: following distance, turning lane, signals, keeping to the right lane.
import type { RouteCrossing } from '../map/route';
import { projectOnPath } from '../map/route';
import { laneAt } from '../map/surface';
import type { World } from '../traffic/world';
import { crossTileOf } from '../traffic/yielding';
import { crossed, type Rule } from './context';

/** A turn at a real junction (a bend in the road needs no signal and no turning lane). */
export function isJunctionTurn(world: World, crossing: RouteCrossing): boolean {
  return (
    crossing.movement.turn !== 'straight' && !crossTileOf(world, crossing.movement.crossId)?.bend
  );
}

const FOLLOW_MIN_S = 1;
const FOLLOW_GRACE_S = 2;
const FOLLOW_FROM_KMH = 15;
const SAME_PATH_M = 1.6;
const SIGNAL_LEAD_S = 1;
const LEFT_LANE_GRACE_S = 6;
const LEFT_TURN_SOON_M = 80;
const FREE_AHEAD_M = 30;

export const followDistance: Rule = ({ world, car, front, dt }, state) => {
  const speed = car.vLong;
  let gap = Infinity;
  for (const agent of world.agents) {
    if (!agent.active || agent.done) continue;
    const hit = projectOnPath(world.player.path, agent.x, agent.z, front - 2, front + 80);
    if (hit.distance <= SAME_PATH_M) gap = Math.min(gap, hit.along - front - agent.halfLength);
  }
  const isClose = speed * 3.6 > FOLLOW_FROM_KMH && gap / speed < FOLLOW_MIN_S;
  state.tailgateS = isClose ? state.tailgateS + dt : 0;
  return state.tailgateS > FOLLOW_GRACE_S ? 'Урд машинаас хэт ойртлоо.' : null;
};

export const laneForTurn: Rule = (ctx, state) => {
  for (const crossing of ctx.world.player.path.crossings) {
    const { turn } = crossing.movement;
    if (!isJunctionTurn(ctx.world, crossing) || !crossed(ctx, state, crossing.startM)) continue;
    if (!state.lane) continue;
    const needed = turn === 'right' ? 0 : state.lane.lanes - 1;
    if (state.lane.index !== needed) return 'Эргэх эгнээнээс эргэсэнгүй.';
  }
  return null;
};

export const signal: Rule = (ctx, state) => {
  const { cabin, world } = ctx;
  const isOn = (side: 'left' | 'right') =>
    cabin.signal === side &&
    cabin.signalOnSince !== null &&
    world.time - cabin.signalOnSince >= SIGNAL_LEAD_S;
  const fail = 'Эргэх, эгнээ солихоос өмнө дохио асаасангүй.';
  for (const crossing of world.player.path.crossings) {
    const side = crossing.movement.turn === 'right' ? 'right' : 'left';
    const isTurn = isJunctionTurn(world, crossing) && crossed(ctx, state, crossing.startM);
    if (isTurn && !isOn(side)) return fail;
  }
  const before = state.lane;
  const now = ctx.lane;
  if (before && now && before.dir === now.dir && before.index !== now.index) {
    if (!isOn(now.index < before.index ? 'right' : 'left')) return fail;
  }
  return null;
};

export const rightLane: Rule = ({ world, lane, routeDir, front, dt }, state) => {
  const isLeftLane =
    lane !== null && lane.lanes > 1 && lane.index === lane.lanes - 1 && lane.dir === routeDir;
  const turnsLeftSoon = world.player.path.crossings.some(
    (c) =>
      c.movement.turn === 'left' && c.startM > front - 1 && c.startM - front < LEFT_TURN_SOON_M,
  );
  const rightLaneTaken = world.agents.some((agent) => {
    if (!agent.active || agent.done) return false;
    const spot = laneAt(world.map, agent.x, agent.z);
    if (!spot || !lane || spot.dir !== routeDir || spot.index >= lane.index) return false;
    const hit = projectOnPath(world.player.path, agent.x, agent.z, front - 5, front + FREE_AHEAD_M);
    return hit.distance < 6;
  });
  const isNeedless = isLeftLane && !turnsLeftSoon && !rightLaneTaken;
  state.leftLaneS = isNeedless ? state.leftLaneS + dt : 0;
  return state.leftLaneS > LEFT_LANE_GRACE_S
    ? 'Баруун эгнээ чөлөөтэй байхад зүүн эгнээгээр явлаа.'
    : null;
};
