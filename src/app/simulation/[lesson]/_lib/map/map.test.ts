import { describe, expect, it } from 'vitest';
import type { Tile } from '@/lib/simLevels/types';
import { buildMap } from './buildMap';
import { TILE, turnTo } from './geometry';
import { routePath } from './route';
import { laneAt, limitAt, onAsphalt } from './surface';

// A plus: junction at [0,1], roads south, north, west and east of it.
const tiles: Tile[] = [
  { kind: 'cross', at: [0, 1], control: 'none' },
  { kind: 'road', at: [0, 0], axis: 'ns', limitKmh: 40 },
  { kind: 'road', at: [0, 2], axis: 'ns' },
  { kind: 'road', at: [-1, 1], axis: 'ew' },
  { kind: 'road', at: [1, 1], axis: 'ew' },
];
const map = buildMap(tiles, 60);

describe('geometry', () => {
  it('turns directions clockwise for right', () => {
    expect([turnTo('n', 'right'), turnTo('n', 'left'), turnTo('w', 'left')]).toEqual([
      'e',
      'w',
      's',
    ]);
  });
});

describe('buildMap', () => {
  it('puts the northbound lane right of the road axis', () => {
    const lane = map.lanes.find((l) => l.dir === 'n')!;
    expect(lane.points[0].x).toBeCloseTo(1.75);
  });

  it('builds 12 connectors at a four-way junction and 6 at a T', () => {
    expect(map.connectors).toHaveLength(12);
    const tee = buildMap(
      tiles.filter((t) => String(t.at) !== '1,1'),
      60,
    );
    expect(tee.connectors).toHaveLength(6);
  });

  it('puts a stop line 1 m before the box on every approach', () => {
    expect(map.stopLines).toHaveLength(4);
    const fromSouth = map.stopLines.find((line) => line.dir === 'n')!;
    expect(fromSouth.z).toBeCloseTo(-TILE + 3.5 + 1 + 1);
  });

  it('adds a crosswalk on each arm, the stop line 1 m before it', () => {
    const zebra = buildMap([{ ...tiles[0], crosswalks: true } as Tile, ...tiles.slice(1)], 60);
    expect(zebra.crosswalks).toHaveLength(4);
    expect(zebra.stopLines.find((line) => line.dir === 'n')!.z).toBeCloseTo(-TILE + 4.5 + 5);
  });
});

describe('routePath', () => {
  it('routes a left turn and records the movement', () => {
    const path = routePath(map, { at: [0, 0], dir: 'n', turns: ['left'] });
    expect(path.crossings[0].movement).toMatchObject({ from: 'n', turn: 'left' });
    expect(path.points.at(-1)!.x).toBeLessThan(-TILE);
    expect(path.length).toBeGreaterThan(90);
  });

  it('starts at the entry edge of its cell, in its lane', () => {
    const path = routePath(map, { at: [0, 0], dir: 'n' });
    expect(path.points[0]).toMatchObject({ x: 1.75, z: TILE / 2 });
    expect(path.points.at(-1)!.z).toBeCloseTo(-2.5 * TILE);
  });

  it('changes lane smoothly after the given distance', () => {
    const wide = buildMap([{ kind: 'road', at: [0, 0], axis: 'ns', lanes: 2 }], 60);
    const path = routePath(wide, {
      at: [0, 0],
      dir: 'n',
      lane: 1,
      laneChange: { afterM: 5, lane: 0 },
    });
    expect(path.points[0].x).toBeCloseTo(1.75);
    expect(path.points.at(-1)!.x).toBeCloseTo(5.25);
  });
});

describe('surface', () => {
  it('knows asphalt, lanes, limits and the junction box', () => {
    expect(onAsphalt(map, 1.75, -10, 0)).toBe(true);
    expect(onAsphalt(map, 12, -10, 0.5)).toBe(false);
    expect(laneAt(map, -1.75, -10)).toMatchObject({ dir: 's', index: 0, lanes: 1 });
    expect(laneAt(map, 10, -TILE + 1.75)).toMatchObject({ dir: 'e' }); // right of eastbound is +z
    expect(laneAt(map, 0, -TILE)).toBeNull();
    expect([limitAt(map, 0, -10), limitAt(map, 0, -2 * TILE)]).toEqual([40, 60]);
  });
});
