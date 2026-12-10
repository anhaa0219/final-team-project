import type { Course } from './course';
import { checkRules } from './rules';
import { START_X, type Scenario } from './scenarios';
import { lightPhase } from './world';

/** One of the five first-chapter lessons (speed limit, stop sign, light, crossing, oncoming). */
export function scenarioCourse(scenario: Scenario): Course {
  return {
    start: { x: START_X, z: 0, heading: 0 },
    judge: (car, previous, time, dt) => checkRules(scenario, car, previous, time, dt),
    light: (memo, time) => lightPhase(scenario, memo.eventStart, time),
  };
}
