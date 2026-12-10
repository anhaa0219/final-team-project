import type { Course } from './course';
import { checkRules, START_MEMO, type RuleMemo } from './rules';
import { START_X, type Scenario } from './scenarios';
import { lightPhase } from './world';

export type ScenarioCourse = Course & { memo: () => RuleMemo };

/** One of the five first-chapter lessons (speed limit, stop sign, light, crossing, oncoming). */
export function scenarioCourse(scenario: Scenario): ScenarioCourse {
  let memo = START_MEMO;
  return {
    start: { x: START_X, z: 0, heading: 0 },
    step: (car, _cabin, time, dt) => {
      memo = checkRules(scenario, car, memo, time, dt);
      return { status: memo.status, reason: memo.reason };
    },
    light: (time) => lightPhase(scenario, memo.eventStart, time),
    memo: () => memo,
  };
}
