import { describe, expect, it } from 'vitest';
import { insetBoards } from '@/app/tests/play/_lib/insetBoards';
import type { CameraDef, PathStep, SignDef } from '@/lib/questions/types';

const sign = (type: SignDef['type'], face: SignDef['face'], below?: SignDef['type']): SignDef => ({
  type,
  below,
  face,
  x: 0,
  z: 0,
});

const OUTSIDE: CameraDef = { pos: [0, 10, 20], look: [0, 0, 0] };
const fromOutside = (signs?: SignDef[]) => insetBoards({ signs, camera: OUTSIDE, actors: [] });
const fromDriver = (signs: SignDef[], path: PathStep[]) =>
  insetBoards({
    signs,
    camera: { driver: 'me' },
    actors: [{ id: 'me', kind: 'car', color: '#fff', path }],
  });

describe('insetBoards', () => {
  it('repeats a lone sign once, even when it stands on two arms', () => {
    const boards = fromOutside([sign('giveWay', 'south'), sign('giveWay', 'north')]);
    expect(boards.map((board) => board.type)).toEqual(['giveWay']);
  });

  it('keeps the same sign with and without a plate apart', () => {
    const signs = [sign('parking', 'south'), sign('parking', 'south', 'plateCar')];
    expect(fromOutside(signs)).toHaveLength(2);
  });

  it('shows nothing when the arms carry different signs, or there is no sign', () => {
    expect(fromOutside([sign('mainRoad', 'south'), sign('giveWay', 'east')])).toEqual([]);
    expect(fromOutside()).toEqual([]);
  });

  it("shows the driver's own signs when the arms differ and we look through the windscreen", () => {
    const signs = [sign('giveWay', 'south', 'plateMainTR'), sign('mainRoad', 'east')];
    const types = (path: PathStep[]) => fromDriver(signs, path).map((board) => board.type);
    const north: PathStep[] = [[1.5, 30], { q: [1.5, 12], to: [1.5, 0] }];
    expect(types(north)).toEqual(['giveWay']);
    expect(
      types([
        [30, -1.5],
        [12, -1.5],
      ]),
    ).toEqual(['mainRoad']); // driving west
    expect(types([[1.5, 30]])).toEqual([]); // standing still: no way to tell
  });
});
