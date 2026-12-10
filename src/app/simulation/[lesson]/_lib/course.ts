// A course is what one drive is judged on: where the car starts and the rules checked every step.
// The first-chapter lessons, answer forks and question situations are all courses.
import type { RuleMemo } from './rules';
import type { VehicleState } from './vehicle';
import type { LightPhase } from './world';

export type Judge = (car: VehicleState, previous: RuleMemo, time: number, dt: number) => RuleMemo;

export type Course = {
  start: { x: number; z: number; heading: number };
  judge: Judge;
  light: (memo: RuleMemo, time: number) => LightPhase;
};
