import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import type { Dir } from '@/lib/simLevels/types';
import { mergedSigns } from './autoSigns';
import { buildMap, type RoadMap } from './buildMap';

const mapOf = (id: string): RoadMap => {
  const level = SIM_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`no level ${id}`);
  return buildMap(level.tiles, level.limitKmh);
};

const yardSigns = (map: RoadMap) =>
  [...mergedSigns(map).entries()]
    .flatMap(([key, signs]) =>
      signs
        .filter((s) => s.type === 'living' || s.type === 'endLiving')
        .map((s) => `${key}:${s.type}:${s.dir}`),
    )
    .sort();

const speedSigns = (map: RoadMap, dir: Dir) =>
  [...mergedSigns(map).entries()].flatMap(([key, signs]) =>
    signs.filter((s) => s.dir === dir && /^(speed|endSpeed)/.test(s.type)).map(() => key),
  );

describe('living zones (5.23 / 5.24)', () => {
  it.each(['18.1', '18.2', '18.6'])('marks both ends of the yard street in %s', (id) => {
    expect(yardSigns(mapOf(id))).toEqual(['0,0:living:n', '0,5:living:s']);
  });

  it('ends the yard before the junction with the main road (18.3)', () => {
    expect(yardSigns(mapOf('18.3'))).toEqual(['0,0:living:n', '0,1:living:s', '0,2:endLiving:n']);
  });

  it('starts the yard the player turns into (18.4)', () => {
    expect(yardSigns(mapOf('18.4'))).toEqual(['0,2:endLiving:w', '1,2:living:e', '2,2:living:w']);
  });

  it('does not repeat 5.23 after a junction inside the yard (18.5)', () => {
    expect(yardSigns(mapOf('18.5'))).toEqual([
      '-1,2:living:e',
      '0,0:living:n',
      '0,3:living:s',
      '2,1:living:n',
      '2,4:living:s',
      '3,2:living:w',
    ]);
  });

  it('lets 5.23 set the yard limit: no automatic speed signs inside (18.4, 18.5)', () => {
    expect(speedSigns(mapOf('18.4'), 'e')).toEqual(['-2,2']);
    expect(speedSigns(mapOf('18.4'), 'w')).toEqual(['-1,2']);
    for (const dir of ['n', 'e', 's', 'w'] as Dir[])
      expect(speedSigns(mapOf('18.5'), dir)).toEqual([]);
  });

  it.each(SIM_LEVELS.map((level) => [level.id] as const))(
    '%s puts 5.23 only on yard streets and 5.24 only where the yard ends',
    (id) => {
      const map = mapOf(id);
      for (const [key, signs] of mergedSigns(map)) {
        const tile = map.byCell.get(key);
        const inYard = tile?.kind === 'road' && tile.living === true;
        for (const sign of signs) {
          if (sign.type === 'living') expect(inYard).toBe(true);
          if (sign.type === 'endLiving') expect(inYard).toBe(false);
        }
      }
    },
  );
});
