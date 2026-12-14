import { describe, expect, it } from 'vitest';
import type { SimLevel, StopGoal, Tile } from '@/lib/simLevels/types';
import { pressCabin, START_CABIN } from '../cabin';
import type { Verdict } from '../course';
import { levelCourse } from '../levelCourse';
import { pointAlong } from '../map/route';
import { createVehicle } from '../vehicle';

const STEP = 1 / 60;
const ROAD: Tile[] = [0, 1, 2, 3, 4].map((row) => ({ kind: 'road', at: [0, row], axis: 'ns' }));
const BELT = pressCabin(START_CABIN, 'belt', 0, 0);

function level(goal: StopGoal): SimLevel {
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
    flaw: 'noStop',
    flawReason: '',
    goal,
  };
}

/** Drives at 30 km/h and stands still with the front at `stopAtM`. */
function stopAt(lvl: SimLevel, stopAtM: number): Verdict {
  const course = levelCourse(lvl);
  let along = 4;
  let verdict: Verdict = { status: 'driving', reason: '' };
  for (let t = 0; t < 60 && verdict.status === 'driving'; t += STEP) {
    const speed = along + 2.18 < stopAtM ? 30 / 3.6 : 0;
    along += speed * STEP;
    const pose = pointAlong(course.world.player.path, along);
    const car = createVehicle(pose.x, pose.z, pose.heading);
    car.vLong = speed;
    verdict = course.step(car, BELT, t, STEP);
  }
  return verdict;
}

describe('stop goal', () => {
  it('passes when the car stands in the green box', () => {
    expect(stopAt(level({ atM: 60 }), 60).status).toBe('passed');
  });

  it('fails for standing still in a no-stopping zone', () => {
    const verdict = stopAt(level({ atM: 60, bannedM: [[20, 40]] }), 30);
    expect(verdict).toEqual({ status: 'failed', reason: 'Зогсохыг хориглосон газар зогслоо.' });
  });

  it('names the no-stopping zone when the car drives past the goal into it', () => {
    const verdict = stopAt(level({ atM: 30, bannedM: [[60, 80]] }), 70);
    expect(verdict.reason).toBe('Зогсохыг хориглосон газар зогслоо.');
  });

  it('fails for missing the goal once past every no-stopping zone', () => {
    const verdict = stopAt(level({ atM: 30, bannedM: [[60, 80]] }), 150);
    expect(verdict).toEqual({ status: 'failed', reason: 'Заасан газар зогссонгүй.' });
  });

  it('passes through a no-stopping zone without stopping', () => {
    expect(stopAt(level({ atM: 60, bannedM: [[20, 40]] }), 60).status).toBe('passed');
  });
});
