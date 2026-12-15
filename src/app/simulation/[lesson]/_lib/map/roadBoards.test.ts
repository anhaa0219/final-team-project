import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import { CHAPTER_16 } from '@/lib/simLevels/chapter16';
import { plus, tee } from '@/lib/simLevels/tiles';
import type { SimLevel } from '@/lib/simLevels/types';
import { laneArrows } from './arrows';
import { buildMap } from './buildMap';
import { DIR_HEADING } from './geometry';
import { buildLevelMap } from './levelMap';
import { laneBoards, namePlates, RIVERS } from './roadBoards';

const levelById = (id: string): SimLevel => {
  const level = SIM_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`no level ${id}`);
  return level;
};

describe('laneBoards', () => {
  it('shows each lane of a two-lane junction approach, left to right', () => {
    const boards = laneBoards(buildMap(plus(2, { control: 'light' }, { lanes: 2 }), 60));
    expect(boards).toHaveLength(4);
    for (const board of boards)
      expect(board.lanes).toEqual([
        ['left', 'straight'],
        ['straight', 'right'],
      ]);
  });

  it('shows only the ways a T junction has', () => {
    const map = buildMap(tee(2, { control: 'light' }, 'n', { lanes: 2 }), 60);
    const player = laneBoards(map).find((board) => board.face === 'south');
    expect(player?.lanes).toEqual([['left'], ['right']]);
  });

  it('stands no board before a one-lane junction or a railway crossing', () => {
    expect(laneBoards(buildMap(plus(2, { control: 'light' }), 60))).toEqual([]);
    expect(laneBoards(buildMap(CHAPTER_16[0].tiles, 60))).toEqual([]);
  });

  it.each(SIM_LEVELS.map((level) => [level.id, level] as const))(
    'level %s shows the same turns as the lane arrows on the road',
    (_, level) => {
      const map = buildLevelMap(level);
      const painted = laneArrows(map);
      for (const board of laneBoards(map)) {
        const facing = painted.filter(
          (arrow) =>
            Math.abs(arrow.heading - DIR_HEADING[board.dir]) < 1e-6 &&
            Math.hypot(arrow.x - board.x, arrow.z - board.z) < 40,
        );
        expect(facing.map((arrow) => arrow.turns).reverse()).toEqual(board.lanes);
      }
    },
  );
});

describe('namePlates', () => {
  it('names the river at the start of the bridge, both ways', () => {
    const plates = namePlates(buildLevelMap(levelById('9.12')));
    expect(plates.map((plate) => plate.dir).sort()).toEqual(['n', 's']);
    for (const plate of plates) expect(RIVERS).toContain(plate.name);
  });

  it('puts one plate per way on a two-tile bridge, with one river name', () => {
    const plates = namePlates(buildLevelMap(levelById('12.11')));
    expect(plates.map((plate) => plate.dir).sort()).toEqual(['n', 's']);
    expect(new Set(plates.map((plate) => plate.name)).size).toBe(1);
    const north = plates.find((plate) => plate.dir === 'n');
    const south = plates.find((plate) => plate.dir === 's');
    expect(north?.z).toBeGreaterThan(-100); // on row 2, where northbound traffic meets the bridge
    expect(south?.z).toBeLessThan(-100); // on row 3, where southbound traffic meets it
  });

  it('stands no plate where there is no bridge', () => {
    expect(namePlates(buildMap(plus(2, { control: 'light' }), 60))).toEqual([]);
  });
});
