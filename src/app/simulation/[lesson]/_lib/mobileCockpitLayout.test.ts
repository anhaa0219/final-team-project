import { describe, expect, it } from 'vitest';
import { getMobileControlMetrics } from './mobileCockpitLayout';

const TARGET_VIEWPORTS = [
  [320, 568],
  [360, 800],
  [375, 812],
  [390, 844],
  [430, 932],
  [568, 320],
  [667, 375],
  [844, 390],
  [1024, 768],
  [1440, 900],
] as const;

describe('mobile cockpit control layout', () => {
  it.each(TARGET_VIEWPORTS)(
    'keeps touch targets in-bounds and usable at %i × %i',
    (width, height) => {
      const metrics = getMobileControlMetrics(width, height);
      const controlsWidth =
        metrics.steeringDiameter + metrics.pedalWidth * 2 + metrics.pedalGap + 8;

      expect(metrics.steeringDiameter).toBeGreaterThanOrEqual(72);
      expect(metrics.pedalWidth).toBeGreaterThanOrEqual(64);
      expect(metrics.brakeHeight).toBeGreaterThanOrEqual(72);
      expect(metrics.acceleratorHeight).toBeGreaterThanOrEqual(80);
      expect(metrics.steeringTravel).toBeGreaterThanOrEqual(metrics.steeringDiameter);
      expect(metrics.steeringTravel).toBeLessThanOrEqual(160);
      expect(controlsWidth).toBeLessThanOrEqual(width - 80);
      expect(metrics.steeringDiameter).toBeLessThanOrEqual(height - 40);
      expect(metrics.brakeHeight).toBeLessThanOrEqual(height - 40);
      expect(metrics.acceleratorHeight).toBeLessThanOrEqual(height - 40);
    },
  );
});
