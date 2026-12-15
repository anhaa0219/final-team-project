import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import { column, plus } from '@/lib/simLevels/tiles';
import type { SimLevel } from '@/lib/simLevels/types';
import { mergedSigns } from './autoSigns';
import { buildMap } from './buildMap';
import { busStopSigns } from './busStops';
import { buildLevelMap } from './levelMap';

const levelById = (id: string): SimLevel => {
  const level = SIM_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`no level ${id}`);
  return level;
};

const stopsOf = (level: SimLevel) =>
  busStopSigns(level, buildMap(level.tiles, level.limitKmh, { hasLight: !!level.light }));

describe('busStopSigns', () => {
  it.each(['21.3', '23.2'])('marks the stop where the bus stands in level %s', (id) => {
    expect(stopsOf(levelById(id))).toEqual([{ cell: [0, 3], sign: { type: 'busStop', dir: 'n' } }]);
  });

  it('marks the stop of a bus waiting at the kerb early in the road', () => {
    expect(stopsOf(levelById('2.3'))).toEqual([
      { cell: [0, 2], sign: { type: 'busStop', dir: 'n' } },
    ]);
  });

  it('leaves a bus standing in the left lane alone', () => {
    expect(stopsOf(levelById('2.5'))).toEqual([]);
  });

  it('leaves a bus queued before a junction alone', () => {
    const level: SimLevel = {
      ...levelById('21.3'),
      tiles: plus(2, { control: 'light' }),
      traffic: [
        {
          id: 'bus',
          kind: 'bus',
          route: { at: [0, 0], dir: 'n' },
          speedKmh: 30,
          stopAtM: 75, // front on the tile before the junction
        },
      ],
    };
    expect(stopsOf(level)).toEqual([]);
  });

  it('leaves the stop out when the player must stop near it', () => {
    const level: SimLevel = { ...levelById('21.3'), goal: { atM: 120 } };
    expect(stopsOf(level)).toEqual([]);
  });

  it('keeps a stop the player is told to drive past', () => {
    const level: SimLevel = { ...levelById('21.3'), goal: { atM: 200 } };
    expect(stopsOf(level)).toHaveLength(1);
  });

  it('leaves a bus without a stop alone', () => {
    const level: SimLevel = {
      ...levelById('21.3'),
      tiles: column([0, 1, 2, 3]),
      traffic: [{ id: 'bus', kind: 'bus', route: { at: [0, 0], dir: 'n' }, speedKmh: 30 }],
    };
    expect(stopsOf(level)).toEqual([]);
  });

  it('puts the stop sign on the level map', () => {
    const signs = mergedSigns(buildLevelMap(levelById('21.3'))).get('0,3') ?? [];
    expect(signs).toContainEqual({ type: 'busStop', dir: 'n' });
  });
});
