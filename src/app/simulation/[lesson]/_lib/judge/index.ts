// Judges the player in one step: always-on rules first, then the level's own, then the finish.
import type { Dir, RuleId } from '@/lib/simLevels/types';
import type { Cabin } from '../cabin';
import { DRIVING, type Verdict } from '../course';
import { boxHalf, cellAt, cellCentre, cellKey, DIR_HEADING, lanesOf } from '../map/geometry';
import { pointAlong } from '../map/route';
import { laneAt } from '../map/surface';
import { HALF_LENGTH } from '../traffic/driver';
import type { World } from '../traffic/world';
import type { VehicleState } from '../vehicle';
import {
  collision,
  keepRight,
  minSpeed,
  offRoad,
  route,
  speeding,
  timeout,
  uTurnPlace,
} from './always';
import type { Rule, RuleContext, RuleState } from './context';
import { belt, dipBeam, headlights } from './cabinRules';
import { judgeGoal } from './goal';
import { followDistance, laneForTurn, rightLane, signal } from './lanes';
import { fullStop, officerSignal, redLight, yieldPedestrian, yieldVehicle } from './priority';

export { START_RULES, type RuleState } from './context';

const FINISH_M = 5;
const LEVEL_RULES: Record<RuleId, Rule> = {
  redLight,
  officerSignal,
  yieldPedestrian,
  yieldVehicle,
  followDistance,
  laneForTurn,
  signal,
  rightLane,
  belt,
  headlights,
  dipBeam,
  minSpeed,
  fullStop,
};

function nearestDir(heading: number): Dir {
  const dirs: Dir[] = ['n', 'e', 's', 'w'];
  return dirs.reduce((best, dir) =>
    Math.cos(heading - DIR_HEADING[dir]) > Math.cos(heading - DIR_HEADING[best]) ? dir : best,
  );
}

function boxAt(world: World, x: number, z: number): string | null {
  const cell = cellAt(x, z);
  const tile = world.map.byCell.get(cellKey(cell));
  if (tile?.kind !== 'cross') return null;
  const centre = cellCentre(cell);
  const half = boxHalf(lanesOf(tile));
  return Math.abs(x - centre.x) <= half && Math.abs(z - centre.z) <= half
    ? `x${cellKey(cell)}`
    : null;
}

export function judgeStep(
  world: World,
  car: VehicleState,
  cabin: Cabin,
  previous: RuleState,
  dt: number,
): { verdict: Verdict; state: RuleState } {
  const state = { ...previous };
  const { player } = world;
  const ctx: RuleContext = {
    world,
    level: world.level,
    car,
    cabin,
    dt,
    front: player.along + HALF_LENGTH.player,
    lane: laneAt(world.map, car.x, car.z),
    routeDir: nearestDir(pointAlong(player.path, player.along).heading),
  };
  const box = boxAt(world, car.x, car.z);
  const rules: Rule[] = [timeout, collision, offRoad, speeding, uTurnPlace, keepRight];
  if (state.inBox && !box) rules.push(route);
  rules.push(...world.level.rules.map((id) => LEVEL_RULES[id]));

  let reason: string | null = null;
  for (const rule of rules) {
    reason = rule(ctx, state) ?? reason;
    if (reason) break;
  }
  state.front = ctx.front;
  state.inBox = box;
  if (ctx.lane) state.lane = ctx.lane;
  if (reason) return { verdict: { status: 'failed', reason }, state };
  const { goal } = world.level;
  if (goal) return { verdict: judgeGoal(goal, ctx, state) ?? DRIVING, state };
  if (player.along >= player.path.length - FINISH_M) {
    return { verdict: { status: 'passed', reason: 'Зөв жолоодлоо!' }, state };
  }
  return { verdict: DRIVING, state };
}
