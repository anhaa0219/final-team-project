import { describe, expect, it } from 'vitest';
import { RENDER_TIERS, fpsBounds, isFrameDue, renderTier, stepQuality } from './renderTiers';

describe('renderTier', () => {
  it('keeps the full look on high', () => {
    expect(renderTier(2)).toMatchObject({
      viewM: null,
      mirrorHz: null,
      mirrorScale: 1,
    });
  });

  it('draws less and caps the frame rate on low', () => {
    expect(renderTier(0)).toMatchObject({ viewM: 250, maxFps: 30, mirrorHz: 15, mirrorScale: 0.5 });
  });

  it('caps phones at 60 fps on medium and high, so 90/120 Hz screens do not heat up', () => {
    expect(renderTier(1).maxFps).toBe(60);
    expect(renderTier(2).maxFps).toBe(60);
  });

  it('draws phones sharp enough for 3x screens and keeps low light', () => {
    expect(RENDER_TIERS.map((tier) => tier.dpr)).toEqual([1, 1.5, 2]);
  });

  it('gives phones half-size mirror pictures and keeps computers the same', () => {
    expect([0, 1, 2].map((level) => renderTier(level).mirrorScale)).toEqual([0.5, 0.75, 1]);
    expect([0, 1, 2].map((level) => renderTier(level, true).mirrorScale)).toEqual([
      0.25, 0.375, 0.5,
    ]);
    // The same object every time, so the scene is not re-tuned on every render.
    expect(renderTier(1, true)).toBe(renderTier(1, true));
  });

  it('clamps out-of-range levels', () => {
    expect(renderTier(-3)).toBe(RENDER_TIERS[0]);
    expect(renderTier(9)).toBe(RENDER_TIERS[2]);
  });
});

describe('stepQuality', () => {
  it('never drops a smooth device, however often it is told to step up', () => {
    let auto = { level: 1, declines: 0 };
    for (let i = 0; i < 50; i++) auto = stepQuality(auto, 1);
    expect(auto).toEqual({ level: 2, declines: 0 });
  });

  it('stops flip-flopping after two steps down', () => {
    let auto = { level: 1, declines: 0 };
    for (const step of [1, -1, 1, -1, 1, 1] as const) auto = stepQuality(auto, step);
    expect(auto).toEqual({ level: 1, declines: 2 });
  });

  it('still steps down after that, and does not count a step down at low', () => {
    expect(stepQuality({ level: 1, declines: 2 }, -1)).toEqual({ level: 0, declines: 3 });
    expect(stepQuality({ level: 0, declines: 0 }, -1)).toEqual({ level: 0, declines: 0 });
  });
});

describe('fpsBounds', () => {
  it('keeps the uncapped bounds for computers', () => {
    expect(fpsBounds(null)).toEqual([40, 58]);
  });

  it('counts holding the cap as smooth', () => {
    expect(60).toBeGreaterThanOrEqual(fpsBounds(60)[1]);
    expect(30).toBeGreaterThanOrEqual(fpsBounds(30)[1]);
  });

  it('does not call a 90 Hz screen slow at the 45 fps it gets under a 60 cap', () => {
    expect(45).toBeGreaterThanOrEqual(fpsBounds(60)[0]);
  });
});

/** Frames drawn in one second on a screen of `hz` under the cap. */
function drawnPerSecond(hz: number, fps: number): number {
  let last = 0;
  let drawn = 0;
  for (let refresh = 1; refresh <= hz; refresh += 1) {
    const now = (refresh * 1000) / hz;
    if (!isFrameDue(now - last, fps)) continue;
    last = now;
    drawn += 1;
  }
  return drawn;
}

describe('isFrameDue', () => {
  it('halves a 120 Hz screen to the 60 cap', () => {
    expect(drawnPerSecond(120, 60)).toBe(60);
  });

  it('never drops a 60 or 90 Hz screen below its own rate under the 60 cap', () => {
    expect(drawnPerSecond(60, 60)).toBe(60);
    expect(drawnPerSecond(90, 60)).toBe(90);
  });

  it('holds the low tier at 30 on a 60 Hz screen', () => {
    expect(drawnPerSecond(60, 30)).toBe(30);
  });
});
