// One driving attempt on a course: fixed-step physics + the course's rule checks.
// No React here so it can be reasoned about alone.
import { followCabin, START_CABIN, type Cabin } from './cabin';
import { DRIVING, type Course, type Verdict } from './course';
import {
  createVehicle,
  selectDirection,
  stepVehicle,
  type DriveInput,
  type VehicleState,
} from './vehicle';

const STEP = 1 / 120;
const MAX_FRAME = 0.1; // never simulate more than 100 ms per frame (tab switch, slow device)

export type Session<C extends Course = Course> = {
  course: C;
  car: VehicleState;
  cabin: Cabin;
  verdict: Verdict;
  time: number;
  running: boolean;
  leftover: number;
  throttle: number; // last pedal position, for engine sound
};

export function createSession<C extends Course>(course: C): Session<C> {
  const { x, z, heading } = course.start;
  return {
    course,
    car: createVehicle(x, z, heading),
    cabin: START_CABIN,
    verdict: DRIVING,
    time: 0,
    running: false,
    leftover: 0,
    throttle: 0,
  };
}

/** Without the seat belt the car will not pull away: the pedal does nothing, brakes still work. */
export function beltedInput(cabin: Cabin, input: DriveInput): DriveInput {
  return cabin.belt ? input : { ...input, throttle: 0 };
}

/** Advances the session in place. Returns true if the lesson status changed this frame. */
export function advanceSession(session: Session, input: DriveInput, frameSeconds: number): boolean {
  session.throttle = input.throttle;
  if (!session.running || session.verdict.status !== 'driving') return false;
  session.leftover += Math.min(frameSeconds, MAX_FRAME);
  const before = session.verdict.status;
  while (session.leftover >= STEP) {
    session.leftover -= STEP;
    session.car = stepVehicle(session.car, beltedInput(session.cabin, input), STEP);
    session.time += STEP;
    session.cabin = followCabin(session.cabin, session.car.heading);
    session.verdict = session.course.step(session.car, session.cabin, session.time, STEP);
    if (session.verdict.status !== 'driving') break;
  }
  return session.verdict.status !== before;
}

export function shiftDirection(session: Session, reverse: boolean): void {
  session.car = selectDirection(session.car, reverse);
}
