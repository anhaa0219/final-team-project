import { describe, expect, it } from 'vitest';
import type { PassZone, SimLevel, Tile } from '@/lib/simLevels/types';
import { pressCabin, START_CABIN } from '../cabin';
import type { Verdict } from '../course';
import { levelCourse } from '../levelCourse';
import { buildLevelMap } from '../map/levelMap';
import { pointAlong, routePath } from '../map/route';
import { createVehicle } from '../vehicle';

const STEP = 1 / 60;
const ROAD: Tile[] = [0, 1, 2, 3, 4, 5].map((row) => ({ kind: 'road', at: [0, row], axis: 'ns' }));
const BELT = pressCabin(START_CABIN, 'belt', 0, 0);

function level(passing: PassZone[]): SimLevel {
  return {
    id: 't.1',
    chapter: 0,
    position: 1,
    title: '',
    task: '',
    law: { clause: null, text: '' },
    limitKmh: 60,
    tiles: ROAD,
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'badOvertake',
    flawReason: '',
    passing,
  };
}

/** Drives at 40 km/h, one lane to the left (the oncoming lane) while the front is in [from, to]. */
function driveLeft(lvl: SimLevel, [from, to]: [number, number]): Verdict {
  const course = levelCourse(lvl);
  let along = 4;
  let verdict: Verdict = { status: 'driving', reason: '' };
  for (let t = 0; t < 60 && verdict.status === 'driving'; t += STEP) {
    along += (40 / 3.6) * STEP;
    const pose = pointAlong(course.world.player.path, along);
    const front = along + 2.18;
    const lateral = front >= from && front <= to ? -3.5 : 0;
    const car = createVehicle(
      pose.x + Math.cos(pose.heading) * lateral,
      pose.z + Math.sin(pose.heading) * lateral,
      pose.heading,
    );
    car.vLong = 40 / 3.6;
    verdict = course.step(car, BELT, t, STEP);
  }
  return verdict;
}

describe('passing zones', () => {
  it('allows the oncoming lane inside a zone where passing is allowed', () => {
    const lvl = level([{ fromM: 40, toM: 140, allowed: true }]);
    expect(driveLeft(lvl, [60, 120]).status).toBe('passed');
  });

  it('fails in the oncoming lane inside a no-passing zone', () => {
    const lvl = level([{ fromM: 40, toM: 140, allowed: false }]);
    expect(driveLeft(lvl, [60, 120]).reason).toBe('Гүйцэж түрүүлэхийг хориглосон газар гүйцлээ.');
  });

  it('still fails in the oncoming lane outside every zone', () => {
    const lvl = level([{ fromM: 40, toM: 140, allowed: true }]);
    expect(driveLeft(lvl, [150, 200]).reason).toBe('Эсрэг урсгалын эгнээнд орлоо.');
  });

  it('a route with a pass stretch runs in the oncoming lane there and back after it', () => {
    const map = buildLevelMap(level([]));
    const plain = routePath(map, { at: [0, 0], dir: 'n' });
    const passing = routePath(map, { at: [0, 0], dir: 'n', pass: [40, 160] });
    expect(pointAlong(passing, 100).x - pointAlong(plain, 100).x).toBeCloseTo(-3.5, 1);
    expect(pointAlong(passing, 200).x).toBeCloseTo(pointAlong(plain, 200).x, 1);
  });
});
