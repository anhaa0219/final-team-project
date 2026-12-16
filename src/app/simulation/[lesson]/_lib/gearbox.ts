// The automatic gear selector (P / R / N / D) on top of the car model. Pure logic, no React.
import type { DriveInput, VehicleState } from './vehicle';

export type Selector = 'P' | 'R' | 'N' | 'D';

export const SELECTORS: Selector[] = ['P', 'R', 'N', 'D'];

const STOPPED_MS = 0.3; // same threshold as selectDirection

/** N is always allowed; P, R and D only when the car is (almost) stopped. */
export function canSelect(car: VehicleState, selector: Selector): boolean {
  return selector === 'N' || Math.abs(car.vLong) <= STOPPED_MS;
}

/** P holds the car, N lets it roll: in both the gas pedal does nothing. */
export function selectorInput(selector: Selector, input: DriveInput): DriveInput {
  if (selector === 'P') return { ...input, throttle: 0, brake: 1 };
  if (selector === 'N') return { ...input, throttle: 0 };
  return input;
}

/** Label for the HUD: P, R, N or D with the automatic gear (D2); a hybrid has no gears, just D. */
export function selectorLabel(selector: Selector, gear: number | null): string {
  return selector === 'D' ? `D${gear ?? ''}` : selector;
}
