import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import { CHAPTER_1 } from '@/lib/simLevels/chapter01';
import { column } from '@/lib/simLevels/tiles';
import type { SimLevel } from '@/lib/simLevels/types';
import { autoCrosswalkCells } from './autoCrosswalks';
import { buildMap, type RoadMap } from './buildMap';
import { cellAt, cellCentre, cellKey, neighbour } from './geometry';
import { buildLevelMap } from './levelMap';
import { markingRects } from './markings';
import { pointAlong, routePath } from './route';

const plainLevel: SimLevel = { ...CHAPTER_1[0], tiles: column([0, 1, 2, 3, 4, 5, 6]), traffic: [] };

/** Where the level means a car to stop, park or change lane. */
function busyPoints(level: SimLevel, map: RoadMap) {
  const player = routePath(map, level.player);
  const points = [
    ...(level.goal ? [pointAlong(player, level.goal.atM)] : []),
    ...(level.player.laneChange ? [pointAlong(player, level.player.laneChange.afterM)] : []),
  ];
  for (const car of level.traffic ?? []) {
    if (car.stopAtM === undefined) continue;
    points.push(pointAlong(routePath(map, car.route), car.stopAtM));
  }
  return points;
}

describe('autoCrosswalkCells', () => {
  it('spaces zebras along a long road, away from its ends and the start', () => {
    const map = buildMap(plainLevel.tiles, plainLevel.limitKmh);
    expect(autoCrosswalkCells(plainLevel, map)).toEqual([
      [0, 1],
      [0, 4],
    ]);
  });
});

describe.each(SIM_LEVELS.map((level) => [level.id, level] as const))('level %s', (_, level) => {
  const base = buildMap(level.tiles, level.limitKmh);
  const map = buildLevelMap(level);
  const added = map.crosswalks.slice(base.crosswalks.length);

  it('keeps the level crosswalks first, in order', () => {
    expect(map.crosswalks.slice(0, base.crosswalks.length)).toEqual(base.crosswalks);
  });

  it('adds zebras only mid-block, clear of other zebras and of busy spots', () => {
    const points = busyPoints(level, base);
    for (const zebra of added) {
      const tile = map.byCell.get(cellKey(cellAt(zebra.x, zebra.z)));
      expect(tile?.kind === 'road' && !tile.rail).toBe(true);
      if (tile?.kind !== 'road') continue;
      const ends = tile.axis === 'ns' ? (['n', 's'] as const) : (['e', 'w'] as const);
      for (const end of ends)
        expect(map.byCell.get(cellKey(neighbour(tile.at, end)))?.kind).toBe('road');
      for (const other of base.crosswalks)
        expect(Math.hypot(other.x - zebra.x, other.z - zebra.z)).toBeGreaterThanOrEqual(80);
      for (const point of points)
        expect(Math.hypot(point.x - zebra.x, point.z - zebra.z)).toBeGreaterThanOrEqual(25);
    }
  });
});

describe('markings on an added zebra', () => {
  it('leave no lane line across the stripes', () => {
    const map = buildLevelMap(plainLevel);
    const zebra = cellCentre([0, 1]);
    expect(map.crosswalks.some((z) => z.x === zebra.x && z.z === zebra.z)).toBe(true);
    const across = markingRects(map).filter(
      (r) => r.kind === 'line' && Math.abs(r.z - zebra.z) < r.sz / 2 + 2 && Math.abs(r.x) < 1,
    );
    expect(across).toEqual([]);
  });
});
