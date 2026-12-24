// What every parking level shares: the street, where the player's route starts, the time limit.
import { column, signAt } from '../tiles';
import type { RouteDef, TrafficDef } from '../types';

export const PARKING_CHAPTER = 25;

export const BASE = {
  chapter: PARKING_CHAPTER,
  limitKmh: 20,
  timeLimitS: 180,
  flaw: 'noStop',
  flawReason: 'Хугацаа дууслаа.',
} as const;

export const STREET = signAt(
  column([-1, 0, 1, 2], { limitKmh: 60 }),
  [0, 0],
  [{ type: 'parking', dir: 'n' }],
);
export const PLAYER: RouteDef = { at: [0, 0], dir: 'n' }; // the street; the car starts at `start`
export const START_Z = -16;

/** Cars going the other way on the street, to make the place feel alive. */
export const passing = (...delays: number[]): TrafficDef[] =>
  delays.map((delayS, i) => ({
    id: `pass${i}`,
    kind: 'car',
    route: { at: [0, 2], dir: 's' },
    speedKmh: 35,
    delayS,
  }));
