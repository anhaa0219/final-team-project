import { describe, expect, it } from 'vitest';
import { selectorLabel } from './gearbox';
import {
  START_POWERTRAIN,
  stepPowertrain,
  type Powertrain,
  type PowertrainKind,
} from './powertrain';

const kmh = (speed: number) => speed / 3.6;

function hold(
  kind: PowertrainKind,
  speedKmh: number,
  throttle: number,
  seconds: number,
  from: Powertrain = START_POWERTRAIN,
  dt = 1 / 60,
): Powertrain {
  let state = from;
  for (let time = 0; time < seconds; time += dt) {
    state = stepPowertrain(state, kind, { speedMs: kmh(speedKmh), throttle }, dt);
  }
  return state;
}

describe('hybrid', () => {
  it('is silent when stopped and has no gears', () => {
    expect(hold('hybrid', 0, 0, 3)).toMatchObject({ engineOn: false, rpm: 0, gear: null });
  });

  it('pulls away gently on the electric motor alone', () => {
    expect(hold('hybrid', 15, 0.25, 3).engineOn).toBe(false);
  });

  it('starts the engine when the driver asks for power', () => {
    const state = hold('hybrid', 30, 1, 3);
    expect(state.engineOn).toBe(true);
    expect(state.rpm).toBeGreaterThan(2500);
  });

  it('keeps running through a short lift, then stops', () => {
    const pulling = hold('hybrid', 40, 1, 2);
    expect(hold('hybrid', 40, 0, 0.4, pulling).engineOn).toBe(true);
    expect(hold('hybrid', 40, 0, 3, pulling)).toMatchObject({ engineOn: false, rpm: 0 });
  });

  it('always runs the engine at highway speed', () => {
    expect(hold('hybrid', 80, 0, 3).engineOn).toBe(true);
  });
});

describe('petrol', () => {
  it('idles when stopped', () => {
    const state = hold('petrol', 0, 0, 3);
    expect(state).toMatchObject({ engineOn: true, gear: 1 });
    expect(state.rpm).toBeCloseTo(750, 0);
  });

  it('cruises quietly in town', () => {
    const { rpm } = hold('petrol', 40, 0.1, 5);
    expect(rpm).toBeGreaterThan(1500);
    expect(rpm).toBeLessThan(2000);
  });

  it('holds a lower gear on full throttle', () => {
    expect(hold('petrol', 40, 1, 5).rpm).toBeGreaterThan(hold('petrol', 40, 0.1, 5).rpm);
  });

  it('settles in one gear at any steady speed and pedal', () => {
    for (let speed = 0; speed <= 130; speed += 5) {
      for (let throttle = 0; throttle <= 1; throttle += 0.1) {
        let state = hold('petrol', speed, throttle, 3);
        const { gear } = state;
        for (let frame = 0; frame < 60; frame++) {
          state = hold('petrol', speed, throttle, 1 / 60, state);
          expect(state.gear).toBe(gear);
        }
      }
    }
  });
});

it('stays in range on a slow device', () => {
  for (const kind of ['hybrid', 'petrol'] as const) {
    const { rpm } = hold(kind, 120, 1, 5, START_POWERTRAIN, 0.1);
    expect(rpm).toBeGreaterThan(0);
    expect(rpm).toBeLessThan(6500);
  }
});

it('shows a gear number only for a car with gears', () => {
  expect(selectorLabel('D', null)).toBe('D');
  expect(selectorLabel('D', 3)).toBe('D3');
  expect(selectorLabel('R', 1)).toBe('R');
});
