// A course is what one drive is judged on: where the car starts and what happens every physics
// step. The first-chapter lessons and the chapter levels are both courses. A course may keep its
// own per-attempt state (useDrive builds a new one on retry).
import type { Cabin } from './cabin';
import type { LessonStatus } from './rules';
import type { VehicleState } from './vehicle';
import type { LightPhase } from './world';

export type Verdict = {
  status: LessonStatus;
  reason: string;
  clause?: string;
  moveTo?: { x: number; z: number; heading: number }; // put the car here, standing (free drive)
};

export const DRIVING: Verdict = { status: 'driving', reason: '' };

export type Room = { minX: number; maxX: number; minZ: number; maxZ: number; height: number };

export type Course = {
  start: { x: number; z: number; heading: number };
  step: (car: VehicleState, cabin: Cabin, time: number, dt: number) => Verdict;
  light: (time: number) => LightPhase; // the light facing the player, for the HUD
  limitKmh?: (x: number, z: number) => number; // speed limit where the car is, for the HUD
  room?: Room; // walls and a ceiling round the car: the camera behind it stays inside
  creepKmh?: number; // the gas fades out towards this speed (parking); default = full gas
};
