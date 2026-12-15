import { describe, expect, it } from 'vitest';
import { RENDER_TIERS, renderTier } from './renderTiers';

describe('renderTier', () => {
  it('keeps the full look on high', () => {
    expect(renderTier(2)).toMatchObject({
      viewM: null,
      maxFps: null,
      mirrorHz: null,
      mirrorScale: 1,
    });
  });

  it('draws less and caps the frame rate on low', () => {
    expect(renderTier(0)).toMatchObject({ viewM: 250, maxFps: 30, mirrorHz: 15, mirrorScale: 0.5 });
  });

  it('clamps out-of-range levels', () => {
    expect(renderTier(-3)).toBe(RENDER_TIERS[0]);
    expect(renderTier(9)).toBe(RENDER_TIERS[2]);
  });
});
