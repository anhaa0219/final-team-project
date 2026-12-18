import { describe, expect, it } from 'vitest';
import {
  cruiseTarget,
  cruiseThrottle,
  newTiltCentre,
  readTilt,
  tiltDegrees,
  tiltSteer,
  type TiltCentre,
} from './assist';

describe('Авто хурд', () => {
  it('stays 10 under the limit and never above 40 km/h', () => {
    expect(cruiseTarget(60)).toBe(40);
    expect(cruiseTarget(40)).toBe(30);
    expect(cruiseTarget(20)).toBe(15);
  });

  it('gives gentle gas below the target and none above it', () => {
    expect(cruiseThrottle(0, 40)).toBe(0.6);
    expect(cruiseThrottle(36, 40)).toBeCloseTo(0.5);
    expect(cruiseThrottle(45, 40)).toBe(0);
  });
});

describe('tilt steering', () => {
  it('reads an upright portrait phone like a wheel, not by its jumpy roll', () => {
    expect(tiltDegrees(90, 0, 0)).toBeCloseTo(0);
    expect(tiltDegrees(70, 90, 0)).toBeCloseTo(20); // turned 20° clockwise; raw gamma says 90
    expect(tiltDegrees(89.9, 45, 0)).toBeCloseTo(0, 0); // gamma is noise when upright
  });

  it('reads a flat or reclined portrait phone by its side-to-side roll', () => {
    expect(tiltDegrees(0, 0, 0)).toBeCloseTo(0);
    expect(tiltDegrees(0, 10, 0)).toBeCloseTo(10);
    expect(tiltDegrees(40, 20, 0)).toBeCloseTo(15.2, 1);
    expect(tiltDegrees(40, -20, 0)).toBeCloseTo(-15.2, 1);
  });

  it('turns right in both landscape directions', () => {
    expect(tiltDegrees(15, -45, 90)).toBeCloseTo(15); // top edge on the left, lifted
    expect(tiltDegrees(-15, 45, 270)).toBeCloseTo(15); // top edge on the right, lowered
    expect(tiltDegrees(-15, 45, -90)).toBeCloseTo(15);
  });

  it('stays smooth when a landscape screen passes upright (beta flips by 180°)', () => {
    expect(tiltDegrees(5, -88, 90)).toBeCloseTo(5);
    expect(tiltDegrees(175, 88, 90)).toBeCloseTo(5);
  });

  it('ignores small tilts and reaches full lock at 25° from neutral', () => {
    expect(tiltSteer(2, 0)).toBe(0);
    expect(tiltSteer(25, 0)).toBe(1);
    expect(tiltSteer(-40, 0)).toBe(-1);
    expect(tiltSteer(14, 0)).toBeCloseTo(0.5);
    expect(tiltSteer(12, 10)).toBe(0);
  });
});

describe('tilt centre', () => {
  const feed = (centre: TiltCentre, readings: number[], nowMs: number) =>
    readings.reduce((state, degrees) => readTilt(state.centre, degrees, nowMs), {
      centre,
      steer: 0,
    });

  it('ignores readings while the screen is still turning', () => {
    const turning = newTiltCentre(1000, 600);
    expect(readTilt(turning, 40, 1500)).toEqual({ centre: turning, steer: 0 });
  });

  it('takes the average of the first five readings as straight ahead', () => {
    const learning = feed(newTiltCentre(1000, 600), [10, 12, 8, 11], 1700);
    expect(learning.steer).toBe(0);
    expect(learning.centre.neutral).toBeNull();
    const learnt = readTilt(learning.centre, 9, 1700);
    expect(learnt.centre.neutral).toBe(10);
    expect(learnt.steer).toBe(0);
    expect(readTilt(learnt.centre, 35, 1800).steer).toBe(1);
    expect(readTilt(learnt.centre, -15, 1800).steer).toBe(-1);
  });
});
