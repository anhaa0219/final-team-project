import { describe, expect, it } from 'vitest';
import type { OfficerPhase, SimLevel, Tile } from '@/lib/simLevels/types';
import { pointAlong } from '../map/route';
import { officerAt, officerSays } from './officer';
import { createWorld, stepWorld, type PlayerPose, type World } from './world';

const STEP = 1 / 60;

function officerPlus(officer: OfficerPhase[]): Tile[] {
  return [
    { kind: 'cross', at: [0, 2], control: 'officer', officer },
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
    tiles: officerPlus([{ pose: 'forward', facing: 's' }]),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: '',
    ...over,
  };
}

function run(world: World, seconds: number, player: () => PlayerPose) {
  for (let t = 0; t < seconds; t += STEP) stepWorld(world, player(), STEP);
}

function parked(world: World, along: number): () => PlayerPose {
  const pose = pointAlong(world.player.path, along);
  return () => ({ x: pose.x, z: pose.z, heading: pose.heading, speed: 0 });
}

describe('officerSays', () => {
  it('right arm forward: all ways from his left, right turn from his chest, nothing else', () => {
    for (const turn of ['left', 'straight', 'right'] as const) {
      expect(officerSays('forward', 's', 'w', turn)).toBe('go'); // arrives on his left (east) side
      expect(officerSays('forward', 's', 'e', turn)).toBe('stop'); // his right side
      expect(officerSays('forward', 's', 's', turn)).toBe('stop'); // his back
    }
    expect(officerSays('forward', 's', 'n', 'right')).toBe('go'); // his chest
    expect(officerSays('forward', 's', 'n', 'straight')).toBe('stop');
  });

  it('arms to the sides or down: straight and right from his sides only', () => {
    for (const pose of ['sides', 'down'] as const) {
      for (const travel of ['w', 'e'] as const) {
        expect(officerSays(pose, 's', travel, 'straight')).toBe('go');
        expect(officerSays(pose, 's', travel, 'right')).toBe('go');
        expect(officerSays(pose, 's', travel, 'left')).toBe('stop');
      }
      expect(officerSays(pose, 's', 'n', 'straight')).toBe('stop');
      expect(officerSays(pose, 's', 's', 'straight')).toBe('stop');
    }
  });

  it('arm up is amber for everyone', () => {
    for (const travel of ['n', 'e', 's', 'w'] as const) {
      expect(officerSays('up', 's', travel, 'straight')).toBe('amber');
    }
  });
});

describe('officer phases', () => {
  it('advance after their seconds and hold the last one', () => {
    const world = createWorld(
      level({
        tiles: officerPlus([
          { pose: 'forward', facing: 's', seconds: 5 },
          { pose: 'sides', facing: 's' },
        ]),
      }),
    );
    run(world, 4.9, parked(world, 0));
    expect(officerAt(world, 'x0,2')?.pose).toBe('forward');
    run(world, 0.2, parked(world, 0));
    expect(officerAt(world, 'x0,2')?.pose).toBe('sides');
    run(world, 30, parked(world, 0));
    expect(officerAt(world, 'x0,2')?.pose).toBe('sides');
  });

  it('advance when the player passes untilPlayerM', () => {
    const world = createWorld(
      level({
        tiles: officerPlus([
          { pose: 'sides', facing: 'e', untilPlayerM: 30 },
          { pose: 'up', facing: 'e' },
        ]),
      }),
    );
    run(world, 1, parked(world, 20));
    expect(officerAt(world, 'x0,2')?.pose).toBe('sides');
    run(world, 1, parked(world, 31));
    expect(officerAt(world, 'x0,2')?.pose).toBe('up');
  });

  it('start again from the first phase in a fresh world', () => {
    const lvl = level({
      tiles: officerPlus([
        { pose: 'forward', facing: 's', seconds: 1 },
        { pose: 'up', facing: 's' },
      ]),
    });
    const first = createWorld(lvl);
    run(first, 3, parked(first, 0));
    expect(officerAt(createWorld(lvl), 'x0,2')?.pose).toBe('forward');
  });
});

describe('traffic at an officer junction', () => {
  it('stops at his chest and goes once he shows his side', () => {
    const world = createWorld(
      level({
        tiles: officerPlus([
          { pose: 'forward', facing: 's', seconds: 16 },
          { pose: 'sides', facing: 'e' },
        ]),
        player: { at: [2, 2], dir: 'w' },
        traffic: [{ id: 'a', kind: 'car', route: { at: [0, 0], dir: 'n' }, speedKmh: 40 }],
      }),
    );
    const car = world.agents[0];
    const { stopM, endM } = car.path.crossings[0];
    run(world, 15, parked(world, 0));
    expect(car.along + 2.2).toBeLessThan(stopM + 0.5);
    expect(car.speed).toBeLessThan(0.1);
    run(world, 16, parked(world, 0));
    expect(car.along).toBeGreaterThan(endM);
  });

  it('lets a walker cross only while the road it crosses is stopped', () => {
    const tiles = officerPlus([
      { pose: 'sides', facing: 'n', seconds: 12 },
      { pose: 'sides', facing: 'e' },
    ]);
    const cross = tiles[0];
    if (cross.kind === 'cross') cross.crosswalks = true;
    const world = createWorld(
      level({ tiles, walkers: [{ id: 'w', crosswalk: 1, fromSide: 'right', delayS: 0 }] }),
    );
    run(world, 10, parked(world, 0));
    expect(world.walkers[0].walked).toBe(0); // east arm traffic (his sides) may go
    run(world, 12, parked(world, 0));
    expect(world.walkers[0].walked).toBeGreaterThan(1);
  });
});
