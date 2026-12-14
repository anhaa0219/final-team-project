// A level that ends by stopping at a spot ("pull over here"), maybe with the hazard lights on.
import type { StopGoal } from '@/lib/simLevels/types';
import type { Verdict } from '../course';
import type { RuleContext, RuleState } from './context';

const STOPPED_MS = 0.3;
const SETTLE_S = 1;
const HAZARD_GRACE_S = 4;
const DEFAULT_WITHIN_M = 8;

export const MISSED_GOAL = 'Заасан газар зогссонгүй.';
export const NO_HAZARD = 'Зогсоод осол ослын дохио асаасангүй.';
export const BANNED_STOP = 'Зогсохыг хориглосон газар зогслоо.';

/** Passed, failed or still driving, judged after every other rule. */
export function judgeGoal(goal: StopGoal, ctx: RuleContext, state: RuleState): Verdict | null {
  const within = goal.withinM ?? DEFAULT_WITHIN_M;
  const isStopped = Math.abs(ctx.car.vLong) < STOPPED_MS;
  state.stoppedS = isStopped ? state.stoppedS + ctx.dt : 0;
  const banned = goal.bannedM ?? [];
  const isBanned = banned.some(([from, to]) => ctx.front >= from && ctx.front <= to);
  if (isBanned && state.stoppedS >= SETTLE_S) return { status: 'failed', reason: BANNED_STOP };
  // Past the goal: missed once stopped outside a red stretch, or past the last one.
  const lastBannedM = Math.max(-Infinity, ...banned.map(([, to]) => to));
  const isMissed = !isBanned && (state.stoppedS >= SETTLE_S || ctx.front > lastBannedM);
  if (ctx.front > goal.atM + within && isMissed) return { status: 'failed', reason: MISSED_GOAL };
  const isThere = Math.abs(ctx.front - goal.atM) <= within;
  if (!isThere || state.stoppedS < SETTLE_S) return null;
  if (!goal.hazard || ctx.cabin.hazard) return { status: 'passed', reason: 'Зөв жолоодлоо!' };
  return state.stoppedS > SETTLE_S + HAZARD_GRACE_S
    ? { status: 'failed', reason: NO_HAZARD }
    : null;
}
