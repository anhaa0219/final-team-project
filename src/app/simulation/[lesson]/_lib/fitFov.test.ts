import { describe, expect, it } from 'vitest';
import { fitFov, horizontalFov } from './fitFov';

describe('fitFov', () => {
  it('keeps the vertical view on ordinary screens (desktop, tablets, square)', () => {
    expect(fitFov(70, 1.63)).toBe(70);
    expect(fitFov(70, 1.78)).toBe(70);
    expect(fitFov(55, 1)).toBe(55);
  });

  it('zooms in on very wide screens (phone on its side) so the view is at most 115° across', () => {
    const fov = fitFov(70, 2.48); // 844 × 340
    expect(fov).toBeLessThan(70);
    expect(horizontalFov(fov, 2.48)).toBeCloseTo(115, 0);
    expect(fitFov(55, 2.48)).toBe(55); // the chase view is already narrower than that
  });

  it('widens an upright phone so its width sees about the base angle', () => {
    const fov = fitFov(55, 0.45);
    expect(fov).toBeGreaterThan(90);
    expect(horizontalFov(fov, 0.45)).toBeCloseTo(55, 0);
  });

  it('never goes past the cap, so the picture does not bend like a fisheye', () => {
    expect(fitFov(70, 0.45)).toBe(105);
    expect(horizontalFov(fitFov(70, 0.45), 0.45)).toBeGreaterThan(55);
  });

  it('ignores a size that is not ready yet', () => {
    expect(fitFov(70, 0)).toBe(70);
    expect(fitFov(70, Number.NaN)).toBe(70);
  });
});
