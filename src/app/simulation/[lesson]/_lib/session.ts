// One driving attempt on a course: fixed-step physics + the course's rule checks.
// No React here so it can be reasoned about alone.
import { cruiseThrottle } from './assist';
import { followCabin, START_CABIN, type Cabin } from './cabin';
import { DRIVING, type Course, type Verdict } from './course';
import { canSelect, selectorInput, type Selector } from './gearbox';
import { START_POWERTRAIN, type Powertrain } from './powertrain';
import {
  createVehicle,
  selectDirection,
  speedKmh,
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
  selector: Selector; // P / R / N / D; starts in D so keyboard play is unchanged
  verdict: Verdict;
  time: number;
  running: boolean;
  leftover: number;
  throttle: number; // the gas the car really gets (0 without the belt, in P / N or paused)
  powertrain: Powertrain; // engine and gear, for the sound and the dashboard
};

export function createSession<C extends Course>(course: C): Session<C> {
  const { x, z, heading } = course.start;
  return {
    course,
    car: createVehicle(x, z, heading),
    cabin: START_CABIN,
    selector: 'D',
    verdict: DRIVING,
    time: 0,
    running: false,
    leftover: 0,
    throttle: 0,
    powertrain: START_POWERTRAIN,
  };
}

/** Without the seat belt the car will not pull away: the pedal does nothing, brakes still work. */
export function beltedInput(cabin: Cabin, input: DriveInput): DriveInput {
  return cabin.belt ? input : { ...input, throttle: 0 };
}

/** What the pedals really do now: the selector, the belt and a creeping course all have a say. */
function pedals({ course, car, cabin, selector }: Session, input: DriveInput): DriveInput {
  const allowed = selectorInput(selector, beltedInput(cabin, input));
  if (course.creepKmh === undefined) return allowed;
  const most = cruiseThrottle(speedKmh(car), course.creepKmh);
  return { ...allowed, throttle: Math.min(allowed.throttle, most) };
}

/** Advances the session in place. Returns true if the lesson status changed this frame. */
export function advanceSession(session: Session, input: DriveInput, frameSeconds: number): boolean {
  session.throttle = 0;
  if (!session.running || session.verdict.status !== 'driving') return false;
  session.throttle = pedals(session, input).throttle;
  session.leftover += Math.min(frameSeconds, MAX_FRAME);
  const before = session.verdict.status;
  while (session.leftover >= STEP) {
    session.leftover -= STEP;
    session.car = stepVehicle(session.car, pedals(session, input), STEP);
    session.time += STEP;
    session.cabin = followCabin(session.cabin, session.car.heading);
    session.verdict = session.course.step(session.car, session.cabin, session.time, STEP);
    if (session.verdict.status !== 'driving') break;
    const { moveTo } = session.verdict;
    if (moveTo) {
      session.car = createVehicle(moveTo.x, moveTo.z, moveTo.heading);
      session.selector = 'D';
    }
  }
  return session.verdict.status !== before;
}

/** The R key: D (or P / N) ↔ R, only when stopped. */
export function shiftDirection(session: Session, reverse: boolean): void {
  selectGear(session, reverse ? 'R' : 'D');
}

/** Moves the gear selector. Returns false (and changes nothing) when the car is moving. */
export function selectGear(session: Session, selector: Selector): boolean {
  if (!canSelect(session.car, selector)) return false;
  if (selector === 'R' || selector === 'D') {
    session.car = selectDirection(session.car, selector === 'R');
  }
  session.selector = selector;
  return true;
}
