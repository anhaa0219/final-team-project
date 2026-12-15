import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import { CHAPTER_1 } from '@/lib/simLevels/chapter01';
import { CHAPTER_7 } from '@/lib/simLevels/chapter07';
import { CHAPTER_11 } from '@/lib/simLevels/chapter11';
import { CHAPTER_14 } from '@/lib/simLevels/chapter14';
import { CHAPTER_16 } from '@/lib/simLevels/chapter16';
import { column, plus, withRows } from '@/lib/simLevels/tiles';
import type { Cell, Dir, Tile } from '@/lib/simLevels/types';
import { mergedSigns, PRIORITY_SIGNS } from './autoSigns';
import { buildMap, type RoadMap } from './buildMap';
import { cellKey } from './geometry';
import { buildLevelMap } from './levelMap';
import { lightPosts, signSpots } from './props';
import { onAsphalt } from './surface';

const typesAt = (map: RoadMap, cell: Cell, dir: Dir) =>
  (mergedSigns(map).get(cellKey(cell)) ?? []).filter((s) => s.dir === dir).map((s) => s.type);

const speedCells = (map: RoadMap, dir: Dir) =>
  [...mergedSigns(map).entries()].flatMap(([key, signs]) =>
    signs
      .filter((s) => s.dir === dir && /^(speed|endSpeed)/.test(s.type))
      .map((s) => `${key}:${s.type}`),
  );

describe('junction signs', () => {
  it('marks the main road and the give-way approaches', () => {
    const map = buildMap(plus(2, { control: 'main', mainAxis: 'ns' }), 60);
    expect(typesAt(map, [0, 2], 'n')).toEqual(['mainRoad']);
    expect(typesAt(map, [0, 2], 's')).toEqual(['mainRoad']);
    expect(typesAt(map, [0, 2], 'e')).toEqual(['giveWay']);
    expect(typesAt(map, [0, 2], 'w')).toEqual(['giveWay']);
  });

  it('warns of an equal junction one tile before it', () => {
    const map = buildMap(plus(2, { control: 'none' }), 60);
    expect(typesAt(map, [0, 1], 'n')).toEqual(['equalCross']);
    expect(typesAt(map, [0, 3], 's')).toEqual(['equalCross']);
    expect(typesAt(map, [-1, 2], 'e')).toEqual(['equalCross']);
    expect(typesAt(map, [1, 2], 'w')).toEqual(['equalCross']);
    expect(mergedSigns(map).get(cellKey([0, 2])) ?? []).toEqual([]);
  });

  it('warns of traffic lights one tile before them', () => {
    const map = buildMap(plus(2, { control: 'light' }), 60);
    for (const [cell, dir] of [
      [[0, 1], 'n'],
      [[0, 3], 's'],
      [[-1, 2], 'e'],
      [[1, 2], 'w'],
    ] as [Cell, Dir][]) {
      expect(typesAt(map, cell, dir)).toEqual(['lightsAhead']);
    }
  });

  it('warns of lights at an officer junction only when the level has lights', () => {
    const lit = buildMap(CHAPTER_7[0].tiles, 60, { hasLight: true });
    const dark = buildMap(CHAPTER_7[0].tiles, 60, { hasLight: false });
    expect(typesAt(lit, [0, 1], 'n')).toEqual(['lightsAhead']);
    const priority = [...mergedSigns(dark).values()]
      .flat()
      .filter((s) => PRIORITY_SIGNS.includes(s.type));
    expect(priority).toEqual([]);
  });

  it('treats a main junction without a main axis as equal', () => {
    const map = buildMap(plus(2, { control: 'main' }), 60);
    expect(typesAt(map, [0, 1], 'n')).toEqual(['equalCross']);
  });

  it('never stacks two priority signs for one approach', () => {
    const map = buildMap(CHAPTER_14[1].tiles, 60);
    for (const signs of mergedSigns(map).values()) {
      for (const dir of ['n', 'e', 's', 'w'] as Dir[]) {
        const priority = signs.filter((s) => s.dir === dir && PRIORITY_SIGNS.includes(s.type));
        expect(priority.length).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('railway crossing signs', () => {
  it('uses rail signs only, and keeps the hand-placed one', () => {
    const map = buildMap(CHAPTER_16[1].tiles, 60);
    expect(typesAt(map, [0, 1], 'n')).toEqual(['railNoBarrier']);
    expect(typesAt(map, [0, 2], 'n')).toEqual([]);
    expect(typesAt(map, [0, 3], 's')).toEqual(['railNoBarrier']);
    expect(typesAt(map, [0, 2], 's')).toEqual(['railCross']);
    const all = [...mergedSigns(map).values()].flat();
    expect(all.filter((s) => PRIORITY_SIGNS.includes(s.type))).toEqual([]);
    expect(all.filter((s) => s.dir === 'e' || s.dir === 'w')).toEqual([]);
  });

  it('warns of a barrier at a crossing with lights', () => {
    const map = buildMap(CHAPTER_16[0].tiles, 60);
    expect(typesAt(map, [0, 3], 's')).toEqual(['railBarrier']);
    expect(typesAt(map, [0, 2], 's')).toEqual([]);
  });
});

describe('speed signs', () => {
  const zone: Tile[] = withRows(column([0, 1, 2, 3, 4, 5, 6], { limitKmh: 60 }), [2, 3, 4], {
    limitKmh: 40,
  });

  it('starts and ends a speed zone in both directions', () => {
    const map = buildMap(zone, 60);
    expect(speedCells(map, 'n').sort()).toEqual(['0,2:speed40', '0,5:endSpeed40']);
    expect(speedCells(map, 's').sort()).toEqual(['0,1:endSpeed40', '0,4:speed40']);
  });

  it('shows a limit other than 60 where the road starts', () => {
    const map = buildMap(column([0, 1, 2, 3], { limitKmh: 20 }), 20);
    expect(speedCells(map, 'n')).toEqual(['0,0:speed20']);
    expect(speedCells(map, 's')).toEqual(['0,3:speed20']);
  });

  it('shows nothing for a limit with no sign in the catalogue', () => {
    const map = buildMap(column([0, 1, 2], { limitKmh: 30 }), 30);
    expect(speedCells(map, 'n')).toEqual([]);
  });

  it('leaves a direction alone when the level placed its own speed sign', () => {
    const map = buildMap(CHAPTER_11[1].tiles, CHAPTER_11[1].limitKmh);
    const auto = speedCells(map, 'n');
    expect(auto.filter((s) => s.endsWith('speed40') || s.endsWith('endSpeed40'))).toHaveLength(2);
    expect(speedCells(map, 's').length).toBeGreaterThan(0);
  });

  it('repeats the sign after a junction inside the zone (it rules only up to the junction)', () => {
    const tiles = plus(2, { control: 'none' }).map((tile) =>
      tile.kind === 'road' && tile.axis === 'ns' ? { ...tile, limitKmh: 40 } : tile,
    );
    const map = buildMap(tiles, 60);
    expect(speedCells(map, 'n').sort()).toEqual(['0,0:speed40', '0,3:speed40']);
    expect(speedCells(map, 's').sort()).toEqual(['0,1:speed40', '0,4:speed40']);
  });

  it('needs no end sign where the zone stops at a junction', () => {
    const map = buildMap(withRows(plus(2, { control: 'none' }), [0, 1], { limitKmh: 40 }), 60);
    expect(speedCells(map, 'n')).toEqual(['0,0:speed40']);
    expect(speedCells(map, 's')).toEqual(['0,1:speed40']);
  });

  it('repeats a level-wide limit after every junction', () => {
    const map = buildMap(plus(2, { control: 'none' }), 40);
    expect(speedCells(map, 'n').sort()).toEqual(['0,0:speed40', '0,3:speed40']);
    expect(speedCells(map, 'e').sort()).toEqual(['-2,2:speed40', '1,2:speed40']);
  });
});

describe('crosswalk warnings', () => {
  it('warns one tile before a zebra on a plain road', () => {
    const map = buildMap(withRows(column([0, 1, 2, 3, 4]), [2], { crosswalk: true }), 60);
    expect(typesAt(map, [0, 1], 'n')).toEqual(['pedWarn']);
    expect(typesAt(map, [0, 3], 's')).toEqual(['pedWarn']);
  });

  it('keeps a hand-placed warning single', () => {
    const map = buildMap(CHAPTER_1[2].tiles, 60);
    expect(typesAt(map, [0, 1], 'n')).toEqual(['pedWarn']);
    expect(typesAt(map, [0, 3], 's')).toEqual(['pedWarn']);
  });
});

describe('tunnel warnings', () => {
  const tunnelAt = (tiles: Tile[], row: number): Tile[] =>
    tiles.map((tile) =>
      tile.kind === 'road' && tile.at[1] === row ? { ...tile, feature: 'tunnel' as const } : tile,
    );
  const tunnelCells = (map: RoadMap) =>
    [...mergedSigns(map).entries()].flatMap(([key, signs]) =>
      signs.filter((s) => s.type === 'tunnel').map((s) => `${key}:${s.dir}`),
    );

  it('warns one tile before a tunnel in both directions', () => {
    const map = buildMap(tunnelAt(column([0, 1, 2, 3, 4, 5]), 3), 60);
    expect(tunnelCells(map).sort()).toEqual(['0,2:n', '0,4:s']);
  });

  it('puts no warning on a junction next to the tunnel', () => {
    const map = buildMap(tunnelAt(plus(2, { control: 'none' }), 3), 60);
    expect(tunnelCells(map)).toEqual(['0,4:s']);
  });

  it('skips the direction that starts inside the tunnel', () => {
    const map = buildMap(tunnelAt(column([0, 1, 2, 3]), 0), 60);
    expect(tunnelCells(map)).toEqual(['0,1:s']);
  });

  it.each(['9.12', '13.10'])('warns of the tunnel in level %s both ways', (id) => {
    const level = SIM_LEVELS.find((l) => l.id === id);
    if (!level) throw new Error(`no level ${id}`);
    expect(tunnelCells(buildLevelMap(level)).sort()).toEqual(['0,2:n', '0,4:s']);
  });
});

describe('every level', () => {
  const zebraGap = (map: RoadMap, p: { x: number; z: number }) =>
    Math.min(
      ...map.crosswalks.map((zebra) => {
        const halfX = zebra.axis === 'ew' ? zebra.halfLength : zebra.depth / 2;
        const halfZ = zebra.axis === 'ew' ? zebra.depth / 2 : zebra.halfLength;
        return Math.hypot(
          Math.max(Math.abs(p.x - zebra.x) - halfX, 0),
          Math.max(Math.abs(p.z - zebra.z) - halfZ, 0),
        );
      }),
      Infinity,
    );

  it.each(SIM_LEVELS.map((level) => [level.id, level] as const))(
    '%s stands its signs on the pavement, clear of zebras, posts and each other',
    (_, level) => {
      const map = buildLevelMap(level);
      const signs = signSpots(map);
      const posts = lightPosts(map, level.light !== undefined);
      signs.forEach((sign, i) => {
        expect.soft(onAsphalt(map, sign.x, sign.z, 0), JSON.stringify(sign)).toBe(false);
        if (sign.type !== 'crosswalk') expect(zebraGap(map, sign)).toBeGreaterThanOrEqual(3);
        for (const post of posts)
          expect(Math.hypot(sign.x - post.x, sign.z - post.z)).toBeGreaterThan(1.5);
        for (const other of signs.slice(i + 1))
          expect(Math.hypot(sign.x - other.x, sign.z - other.z)).toBeGreaterThanOrEqual(1.19);
      });
    },
  );
});
