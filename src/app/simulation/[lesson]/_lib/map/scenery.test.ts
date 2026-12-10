import { describe, expect, it } from 'vitest';
import { plus, withRows, column } from '@/lib/simLevels/tiles';
import { cityBlocks } from './blocks';
import { buildMap } from './buildMap';
import { markingRects } from './markings';
import { onAsphalt } from './surface';

const junction = buildMap(plus(2, { control: 'light', crosswalks: true }), 60);
const avenue = buildMap(withRows(column([0, 1, 2], { lanes: 2 }), [1], { crosswalk: true }), 60);

describe('markingRects', () => {
  it('paints only on the asphalt', () => {
    for (const rect of [...markingRects(junction), ...markingRects(avenue)]) {
      expect(
        onAsphalt(junction, rect.x, rect.z, 0.01) || onAsphalt(avenue, rect.x, rect.z, 0.01),
      ).toBe(true);
    }
  });

  it('draws a stop line on every approach and stripes on every crosswalk', () => {
    const rects = markingRects(junction);
    expect(rects.filter((r) => r.kind === 'stop')).toHaveLength(4);
    expect(rects.filter((r) => r.kind === 'zebra').length).toBeGreaterThanOrEqual(4 * 6);
  });

  it('keeps the junction box free of lane lines', () => {
    const inBox = markingRects(junction).filter(
      (r) => r.kind === 'line' && Math.abs(r.x) < 4.5 && Math.abs(r.z + 80) < 4.5,
    );
    expect(inBox).toEqual([]);
  });
});

describe('cityBlocks', () => {
  it('never stands on the road or the pavement', () => {
    for (const map of [junction, avenue]) {
      for (const block of cityBlocks(map, 7)) {
        for (const [dx, dz] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
          [0, 0],
        ]) {
          expect(
            onAsphalt(map, block.x + (dx * block.width) / 2, block.z + (dz * block.depth) / 2, 4),
          ).toBe(false);
        }
      }
    }
  });

  it('is the same city for the same seed', () => {
    expect(cityBlocks(junction, 3)).toEqual(cityBlocks(junction, 3));
    expect(cityBlocks(junction, 3).length).toBeGreaterThan(10);
  });
});
