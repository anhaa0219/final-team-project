import { describe, expect, it } from 'vitest';
import type { SimLevel, Tile } from '@/lib/simLevels/types';
import { buildLevelMap } from '../map/levelMap';
import { pointAlong, routePath } from '../map/route';
import { lightFor, lightRemaining } from './lights';
import { conflictBetween, yieldsTo } from './priority';
import { createWorld, stepWorld, type PlayerPose, type World } from './world';

// A plus with longer arms: junction at [0,2].
function plus(cross: Partial<Extract<Tile, { kind: 'cross' }>> = {}): Tile[] {
  return [
    { kind: 'cross', at: [0, 2], control: 'none', ...cross },
    ...[0, 1, 3, 4].map((row): Tile => ({ kind: 'road', at: [0, row], axis: 'ns' })),
    ...[-2, -1, 1, 2].map((col): Tile => ({ kind: 'road', at: [col, 2], axis: 'ew' })),
  ];
}

function level(over: Partial<SimLevel>): SimLevel {
  return {
    id: 't.1',
    chapter: 0,
    position: 1,
    title: '',
    task: '',
    law: { clause: null, text: '' },
    limitKmh: 60,
    tiles: plus(),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: '',
    ...over,
  };
}

const STEP = 1 / 60;

function run(
  world: World,
  seconds: number,
  player: (time: number) => PlayerPose,
  each?: () => void,
) {
  for (let t = 0; t < seconds; t += STEP) {
    stepWorld(world, player(world.time), STEP);
    each?.();
  }
}

function parked(world: World, along: number): () => PlayerPose {
  const pose = pointAlong(world.player.path, along);
  return () => ({ x: pose.x, z: pose.z, heading: pose.heading, speed: 0 });
}

describe('lights', () => {
  it('cycles north–south green, yellow, all red, then east–west', () => {
    const def = { greenS: 10, offsetS: 0 };
    expect([0, 11, 13.5, 15, 25].map((t) => lightFor(def, 'n', t))).toEqual([
      'green',
      'yellow',
      'red',
      'red',
      'red',
    ]);
    expect([lightFor(def, 'e', 15), lightFor(def, 'w', 25)]).toEqual(['green', 'yellow']);
    expect(lightFor(undefined, 'e', 15)).toBe('green');
  });
});

describe('priority', () => {
  const at = (from: 'n' | 'e' | 's' | 'w', turn: 'left' | 'straight' | 'right' = 'straight') => ({
    crossId: 'x',
    from,
    turn,
  });

  it('yields to a road user from the right at an uncontrolled junction', () => {
    expect(yieldsTo(at('n'), at('w'), 'none')).toBe(true);
    expect(yieldsTo(at('w'), at('n'), 'none')).toBe(false);
  });

  it('turns left only after oncoming straight traffic', () => {
    expect(yieldsTo(at('n', 'left'), at('s'), 'light')).toBe(true);
    expect(yieldsTo(at('s'), at('n', 'left'), 'light')).toBe(false);
  });

  it('gives the main road priority', () => {
    expect(yieldsTo(at('n'), at('e'), 'main', 'ew')).toBe(true);
    expect(yieldsTo(at('e'), at('n'), 'main', 'ew')).toBe(false);
  });

  it('finds where a tight right turn merges with the straight path from the left', () => {
    const { connectors } = buildLevelMap(level({}));
    const connector = (id: string) => connectors.find((c) => c.id === `x0,2:${id}`)!;
    const merge = conflictBetween(connector('n0>e0'), connector('e0>e0'));
    expect(merge).not.toBeNull();
    expect(merge!.atB).toBeGreaterThan(4);
  });
});

describe('cars', () => {
  it('follow a stopped player and wait behind them, never inside them', () => {
    const world = createWorld(
      level({ traffic: [{ id: 'a', kind: 'car', route: { at: [0, 0], dir: 'n' }, speedKmh: 50 }] }),
    );
    const car = world.agents[0];
    let minGap = Infinity;
    run(world, 20, parked(world, 60), () => {
      minGap = Math.min(minGap, Math.hypot(car.x - world.player.x, car.z - world.player.z) - 4.4);
    });
    expect(minGap).toBeGreaterThan(2);
    expect(car.speed).toBeLessThan(0.1);
  });

  it('stop at a red light and go on green', () => {
    const world = createWorld(
      level({
        tiles: plus({ control: 'light' }),
        light: { greenS: 10, offsetS: 13 }, // north–south red for the first 15 s
        player: { at: [2, 2], dir: 'w' },
        traffic: [{ id: 'a', kind: 'car', route: { at: [0, 0], dir: 'n' }, speedKmh: 40 }],
      }),
    );
    const car = world.agents[0];
    const { stopM, endM } = car.path.crossings[0];
    run(world, 14, parked(world, 0));
    expect(car.along + 2.2).toBeLessThan(stopM + 0.3);
    expect(car.speed).toBeLessThan(0.1);
    run(world, 16, parked(world, 0));
    expect(car.along).toBeGreaterThan(endM);
  });

  it('give way to the player coming from their right', () => {
    const world = createWorld(
      level({
        player: { at: [0, 1], dir: 'n' },
        traffic: [{ id: 'a', kind: 'car', route: { at: [-1, 2], dir: 'e' }, speedKmh: 40 }],
      }),
    );
    const car = world.agents[0];
    const path = routePath(world.map, world.level.player);
    const playerEnd = world.player.path.crossings[0].endM;
    let carAlongWhenPlayerLeft = Infinity;
    run(
      world,
      12,
      (time) => {
        const pose = pointAlong(path, time * 10);
        return { x: pose.x, z: pose.z, heading: pose.heading, speed: 10 };
      },
      () => {
        if (world.player.along >= playerEnd && carAlongWhenPlayerLeft === Infinity) {
          carAlongWhenPlayerLeft = car.along;
        }
      },
    );
    expect(carAlongWhenPlayerLeft + 2.2).toBeLessThan(car.path.crossings[0].stopM + 0.5);
    expect(car.along).toBeGreaterThan(car.path.crossings[0].endM); // and then went on
  });
});

describe('walkers', () => {
  it('start when the player is within 40 m and cross in about width / 1.3 s', () => {
    const world = createWorld(
      level({
        tiles: [0, 1, 2, 3].map((row): Tile => ({
          kind: 'road',
          at: [0, row],
          axis: 'ns',
          crosswalk: row === 2,
        })),
        walkers: [{ id: 'w', crosswalk: 0, fromSide: 'right' }],
      }),
    );
    const walker = world.walkers[0];
    const zebraAlong = 100; // crosswalk in the middle of the third tile
    run(world, 1, parked(world, zebraAlong - 60));
    expect(walker.walking).toBe(false);
    expect(walker.x).toBeGreaterThan(3.5); // waits on the right pavement
    run(world, 1, parked(world, zebraAlong - 35));
    expect(walker.walking).toBe(true);
    run(world, 8, parked(world, zebraAlong - 35));
    expect(walker.done).toBe(true);
    expect(walker.x).toBeLessThan(-3.5);
  });
});

describe('lightRemaining', () => {
  const def = { greenS: 25, offsetS: 0 };
  it('counts whole seconds down to the next colour, never 0', () => {
    expect(lightRemaining(def, 'n', 0)).toBe(25);
    expect(lightRemaining(def, 'n', 24.2)).toBe(1);
    expect(lightRemaining(def, 'n', 25)).toBe(3);
    expect(lightRemaining(def, 'e', 0)).toBe(29);
    expect(lightRemaining(def, 'n', 27.99)).toBe(1); // end of yellow
  });
});

describe('stop lines', () => {
  it('a car held at a red light notes that line once, not every step', () => {
    const world = createWorld(
      level({
        tiles: plus({ control: 'light' }),
        light: { greenS: 12, offsetS: 16 },
        player: { at: [-2, 2], dir: 'e' },
        traffic: [{ id: 'car', kind: 'car', route: { at: [0, 0], dir: 'n' }, speedKmh: 40 }],
      }),
    );
    run(world, 14, parked(world, 0));
    const car = world.agents[0];
    expect(car.speed).toBe(0);
    expect(car.halted.length).toBeLessThanOrEqual(1);
  });
});
