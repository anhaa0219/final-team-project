import { describe, expect, it } from 'vitest';
import { cruiseTarget, cruiseThrottle, tiltDegrees, tiltSteer } from './assist';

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
  it('uses roll in portrait and ±pitch in landscape', () => {
    expect(tiltDegrees(10, 20, 0)).toBe(20);
    expect(tiltDegrees(10, 20, 90)).toBe(10);
    expect(tiltDegrees(10, 20, 270)).toBe(-10);
    expect(tiltDegrees(10, 20, -90)).toBe(-10);
  });

  it('ignores small tilts and reaches full lock at 25° from neutral', () => {
    expect(tiltSteer(2, 0)).toBe(0);
    expect(tiltSteer(25, 0)).toBe(1);
    expect(tiltSteer(-40, 0)).toBe(-1);
    expect(tiltSteer(14, 0)).toBeCloseTo(0.5);
    expect(tiltSteer(12, 10)).toBe(0);
  });
});
