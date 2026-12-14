import { describe, expect, it } from 'vitest';
import type { SimLevel, Tile } from '@/lib/simLevels/types';
import { pressCabin, START_CABIN } from '../cabin';
import type { Verdict } from '../course';
import { levelCourse } from '../levelCourse';
import { buildLevelMap } from '../map/levelMap';
import { pointAlong, routePath, type RoutePath } from '../map/route';
import { createVehicle } from '../vehicle';

const STEP = 1 / 60;
const ROAD: Tile[] = [0, 1, 2, 3, 4, 5].map((row) => ({ kind: 'road', at: [0, row], axis: 'ns' }));
const BELT = pressCabin(START_CABIN, 'belt', 0, 0);

const level: SimLevel = {
  id: 't.1',
  chapter: 0,
  position: 1,
  title: '',
  task: '',
  law: { clause: null, text: '' },
  limitKmh: 60,
  tiles: ROAD,
  player: { at: [0, 0], dir: 'n', uTurnAtM: 150 },
  noUTurnM: [[90, 110]],
  rules: [],
  flaw: 'badUTurn',
  flawReason: '',
};

/** Drives `path` at 20 km/h from start to end. */
function driveAlong(path: (lvl: SimLevel) => RoutePath, lvl = level): Verdict {
  const course = levelCourse(lvl);
  const route = path(lvl);
  let along = 4;
  let verdict: Verdict = { status: 'driving', reason: '' };
  for (let t = 0; t < 120 && verdict.status === 'driving'; t += STEP) {
    along = Math.min(along + (20 / 3.6) * STEP, route.length);
    const pose = pointAlong(route, along);
    const car = createVehicle(pose.x, pose.z, pose.heading);
    car.vLong = 20 / 3.6;
    verdict = course.step(car, BELT, t, STEP);
  }
  return verdict;
}

describe('U-turns', () => {
  it('a route turns back at uTurnAtM into the other lane', () => {
    const map = buildLevelMap(level);
    const path = routePath(map, level.player);
    const out = pointAlong(path, 130);
    const back = pointAlong(path, 150 + Math.PI * 1.75 + 20);
    expect(back.z).toBeCloseTo(out.z, 0);
    expect(back.x).toBeCloseTo(-out.x, 1);
    expect(Math.cos(back.heading - out.heading)).toBeCloseTo(-1, 2);
    expect(path.length).toBeGreaterThan(290);
  });

  it('on a two-lane road comes back in the same lane the other way', () => {
    const wide = { ...level, tiles: ROAD.map((tile) => ({ ...tile, lanes: 2 as const })) };
    const path = routePath(buildLevelMap(wide), wide.player);
    const out = pointAlong(path, 130);
    const back = pointAlong(path, 150 + Math.PI * out.x + 3);
    expect(back.x).toBeCloseTo(-out.x, 1);
  });

  it('passes for turning back where the level allows it', () => {
    expect(driveAlong((lvl) => routePath(buildLevelMap(lvl), lvl.player)).status).toBe('passed');
  });

  it('passes for crossing the same junction again on the way back', () => {
    const tiles: Tile[] = [
      ...[0, 1, 3, 4, 5].map((row): Tile => ({ kind: 'road', at: [0, row], axis: 'ns' })),
      { kind: 'cross', at: [0, 2], control: 'none' },
      ...[-1, 1].map((col): Tile => ({ kind: 'road', at: [col, 2], axis: 'ew' })),
    ];
    const lvl = { ...level, tiles, player: { ...level.player, uTurnAtM: 170 }, noUTurnM: [] };
    expect(driveAlong((l) => routePath(buildLevelMap(l), l.player), lvl).status).toBe('passed');
  });

  it('fails for turning back in a stretch where U-turns are forbidden', () => {
    const early = (lvl: SimLevel) =>
      routePath(buildLevelMap(lvl), { ...lvl.player, uTurnAtM: 100 });
    expect(driveAlong(early).reason).toBe('Буцаж эргэхийг хориглосон газар эргэлээ.');
  });
});
