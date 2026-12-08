// One driving attempt: fixed-step physics + rule checks. No React here so it can be reasoned about alone.
import { START_MEMO, checkRules, type RuleMemo } from './rules';
import { START_X, type Scenario } from './scenarios';
import {
  createVehicle,
  selectDirection,
  stepVehicle,
  type DriveInput,
  type VehicleState,
} from './vehicle';

const STEP = 1 / 120;
const MAX_FRAME = 0.1; // never simulate more than 100 ms per frame (tab switch, slow device)

export type Session = {
  scenario: Scenario;
  car: VehicleState;
  memo: RuleMemo;
  time: number;
  running: boolean;
  leftover: number;
  throttle: number; // last pedal position, for engine sound
};

export function createSession(scenario: Scenario): Session {
  return {
    scenario,
    car: createVehicle(START_X, 0, 0),
    memo: START_MEMO,
    time: 0,
    running: false,
    leftover: 0,
    throttle: 0,
  };
}

/** Advances the session in place. Returns true if the lesson status changed this frame. */
export function advanceSession(session: Session, input: DriveInput, frameSeconds: number): boolean {
  session.throttle = input.throttle;
  if (!session.running || session.memo.status !== 'driving') return false;
  session.leftover += Math.min(frameSeconds, MAX_FRAME);
  const before = session.memo.status;
  while (session.leftover >= STEP) {
    session.leftover -= STEP;
    session.car = stepVehicle(session.car, input, STEP);
    session.time += STEP;
    session.memo = checkRules(session.scenario, session.car, session.memo, session.time, STEP);
    if (session.memo.status !== 'driving') break;
  }
  return session.memo.status !== before;
}

export function shiftDirection(session: Session, reverse: boolean): void {
  session.car = selectDirection(session.car, reverse);
}
