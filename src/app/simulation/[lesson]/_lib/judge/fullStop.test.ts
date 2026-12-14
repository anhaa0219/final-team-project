import { describe, expect, it } from 'vitest';
import type { SimLevel, Tile } from '@/lib/simLevels/types';
import { pressCabin, START_CABIN } from '../cabin';
import type { Verdict } from '../course';
import { ghostDrive } from '../ghost';
import { levelCourse } from '../levelCourse';
import { pointAlong } from '../map/route';
import { createVehicle } from '../vehicle';

const STEP = 1 / 60;
const BELT = pressCabin(START_CABIN, 'belt', 0, 0);
const tiles: Tile[] = [
  { kind: 'cross', at: [0, 2], control: 'main', mainAxis: 'ew' },
  ...[0, 3, 4].map((row): Tile => ({ kind: 'road', at: [0, row], axis: 'ns' })),
  { kind: 'road', at: [0, 1], axis: 'ns', signs: [{ type: 'stop', dir: 'n' }] },
  ...[-2, -1, 1, 2].map((col): Tile => ({ kind: 'road', at: [col, 2], axis: 'ew' })),
];
const level: SimLevel = {
  id: 't.1',
  chapter: 0,
  position: 1,
  title: '',
  task: '',
  law: { clause: null, text: '' },
  limitKmh: 60,
  tiles,
  player: { at: [0, 0], dir: 'n' },
  rules: ['fullStop'],
  flaw: 'rollStop',
  flawReason: 'Зогс тэмдгийн өмнө бүрэн зогссонгүй.',
};

/** 30 km/h; with `haltS`, stands that long with the front just before the stop line. */
function drive(haltS: number): Verdict {
  const course = levelCourse(level);
  const { path } = course.world.player;
  const line = path.crossings[0].stopM;
  let along = 4;
  let heldS = 0;
  let verdict: Verdict = { status: 'driving', reason: '' };
  for (let t = 0; t < 60 && verdict.status === 'driving'; t += STEP) {
    const isAtLine = along + 2.18 >= line - 1 && heldS < haltS;
    const speed = isAtLine ? 0 : 30 / 3.6;
    if (isAtLine) heldS += STEP;
    along += speed * STEP;
    const pose = pointAlong(path, along);
    const car = createVehicle(pose.x, pose.z, pose.heading);
    car.vLong = speed;
    verdict = course.step(car, BELT, t, STEP);
  }
  return verdict;
}

describe('stop sign', () => {
  it('fails for rolling through without a full stop', () => {
    expect(drive(0).reason).toBe('Зогс тэмдгийн өмнө бүрэн зогссонгүй.');
  });

  it('passes after a full stop at the line', () => {
    expect(drive(1.5).status).toBe('passed');
  });

  it('the careful ghost halts at the line and passes; the rolling one fails', () => {
    expect(ghostDrive(level).status).toBe('passed');
    expect(ghostDrive(level, 'rollStop').reason).toBe('Зогс тэмдгийн өмнө бүрэн зогссонгүй.');
  });
});
