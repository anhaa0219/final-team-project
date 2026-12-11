import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import { CHAPTER_16 } from '@/lib/simLevels/chapter16';
import { plus, tee } from '@/lib/simLevels/tiles';
import { buildMap } from './buildMap';
import { cityLots, streetLamps, streetTrees } from './cityLots';
import { directionBoards } from './directionBoards';
import { buildLevelMap } from './levelMap';
import { onAsphalt } from './surface';

describe('directionBoards', () => {
  it('stands one board before every approach of a signalled junction', () => {
    const boards = directionBoards(buildMap(plus(2, { control: 'light' }), 60));
    expect(boards).toHaveLength(4);
    for (const board of boards)
      expect(board.exits.map((exit) => exit.turn)).toEqual(['left', 'straight', 'right']);
  });

  it('shows only the exits a T junction has', () => {
    const boards = directionBoards(buildMap(tee(2, { control: 'light' }, 'n'), 60));
    const player = boards.find((board) => board.face === 'south');
    expect(player?.exits.map((exit) => exit.turn)).toEqual(['left', 'right']);
  });

  it('leaves equal junctions and railway crossings without boards', () => {
    expect(directionBoards(buildMap(plus(2, { control: 'none' }), 60))).toEqual([]);
    expect(directionBoards(buildMap(CHAPTER_16[0].tiles, 60))).toEqual([]);
  });

  it('names an exit the same from every approach, and never twice on one board', () => {
    const boards = directionBoards(buildMap(plus(2, { control: 'main', mainAxis: 'ns' }), 60));
    const names = new Map<string, Set<string>>();
    for (const board of boards) {
      expect(new Set(board.exits.map((exit) => exit.name)).size).toBe(board.exits.length);
      for (const exit of board.exits)
        names.set(exit.to, (names.get(exit.to) ?? new Set()).add(exit.name));
    }
    expect(names.size).toBe(4);
    for (const set of names.values()) expect(set.size).toBe(1);
  });
});

describe.each(SIM_LEVELS.map((level) => [level.id, level] as const))('level %s', (_, level) => {
  it('stands its boards on the pavement, clear of buildings, trees and lamps', () => {
    const map = buildLevelMap(level);
    const spots = [...streetTrees(map, 7), ...streetLamps(map)];
    const lots = cityLots(map, 7);
    for (const board of directionBoards(map)) {
      expect(onAsphalt(map, board.x, board.z, 1)).toBe(false);
      for (const spot of spots)
        expect(Math.hypot(spot.x - board.x, spot.z - board.z)).toBeGreaterThanOrEqual(2.5);
      for (const lot of lots) {
        const xs = lot.p.filter((_, i) => i % 2 === 0).map((v) => v / 10);
        const zs = lot.p.filter((_, i) => i % 2 === 1).map((v) => -v / 10);
        const gap = Math.hypot(
          Math.max(Math.min(...xs) - board.x, 0, board.x - Math.max(...xs)),
          Math.max(Math.min(...zs) - board.z, 0, board.z - Math.max(...zs)),
        );
        expect(gap).toBeGreaterThanOrEqual(2.5);
      }
    }
  });
});
