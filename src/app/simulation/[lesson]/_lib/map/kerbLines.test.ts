import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import { column, plus, signAt, withRows } from '@/lib/simLevels/tiles';
import { buildMap } from './buildMap';
import { buildLevelMap } from './levelMap';
import { dashSpans, kerbSegments, type KerbSegment } from './kerbLines';

const round = (n: number) => Math.round(n * 100) / 100;
const show = ({ from, to, dashed }: KerbSegment) =>
  `${round(from.x)},${round(from.z)}->${round(to.x)},${round(to.z)}${dashed ? ' dashed' : ''}`;

describe('kerb lines (yellow, no stopping)', () => {
  it('runs 5 m up to a plain-road zebra on the right of each stream', () => {
    const map = buildMap(withRows(column([0, 1, 2]), [1], { crosswalk: true }), 60);
    expect(kerbSegments(map).map(show).sort()).toEqual(['-3.4,-42->-3.4,-47', '3.4,-38->3.4,-33']);
  });

  it('runs 5 m out from a junction on both sides of every arm', () => {
    const map = buildMap(plus(2, { control: 'none' }), 60);
    const lines = kerbSegments(map).map(show);
    expect(lines).toHaveLength(8);
    expect(lines).toContain('3.4,-75.5->3.4,-70.5');
    expect(lines).toContain('-3.4,-75.5->-3.4,-70.5');
  });

  it('follows a "no stopping" sign up to the next junction', () => {
    const tiles = signAt(plus(2, { control: 'none' }), [0, 0], [{ type: 'noStopping', dir: 'n' }]);
    expect(kerbSegments(buildMap(tiles, 60)).map(show)).toContain('3.4,16->3.4,-75.5');
  });

  it('dashes the line after a "no parking" sign to the end of the street', () => {
    const tiles = signAt(column([0, 1, 2]), [0, 1], [{ type: 'noParking', dir: 'n' }]);
    expect(kerbSegments(buildMap(tiles, 60)).map(show)).toEqual(['3.4,-24->3.4,-100 dashed']);
  });

  it('leaves railway crossings to their own rules', () => {
    const level = SIM_LEVELS.find((l) => l.id === '16.8');
    if (!level) throw new Error('no level 16.8');
    const map = buildLevelMap(level);
    const crossing = map.tiles.find((tile) => tile.kind === 'cross');
    if (!crossing) throw new Error('no crossing');
    const near = kerbSegments(map).filter(
      ({ from }) => Math.abs(from.z + crossing.at[1] * 40) < 15 && Math.abs(from.x) < 10,
    );
    expect(near).toEqual([]);
  });
});

describe('dashes', () => {
  it('splits a dashed line into 1 m of paint and 1 m of gap', () => {
    expect(dashSpans(5, true)).toEqual([
      { at: -2, long: 1 },
      { at: 0, long: 1 },
    ]);
    expect(dashSpans(5, false)).toEqual([{ at: 0, long: 5 }]);
  });
});
