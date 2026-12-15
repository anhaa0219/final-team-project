import { describe, expect, it } from 'vitest';
import type { OfficerPhase, SimLevel, Tile } from '@/lib/simLevels/types';
import { pressCabin, START_CABIN, type Cabin } from '../cabin';
import type { Verdict } from '../course';
import { levelCourse } from '../levelCourse';
import { pointAlong, routePath, type RoutePath } from '../map/route';
import { createVehicle } from '../vehicle';
import type { World } from '../traffic/world';

const STEP = 1 / 60;
const road = (rows: number[], extra: Partial<Extract<Tile, { kind: 'road' }>> = {}): Tile[] =>
  rows.map((row) => ({ kind: 'road', at: [0, row], axis: 'ns', ...extra }));
const plus = (cross: Partial<Extract<Tile, { kind: 'cross' }>> = {}, lanes: 1 | 2 = 1): Tile[] => [
  { kind: 'cross', at: [0, 2], control: 'none', lanes, ...cross },
  ...[0, 1, 3, 4].map((row): Tile => ({ kind: 'road', at: [0, row], axis: 'ns', lanes })),
  ...[-2, -1, 1, 2].map((col): Tile => ({ kind: 'road', at: [col, 2], axis: 'ew', lanes })),
];

function level(over: Partial<SimLevel>): SimLevel {
  return {
    id: 't.1',
    chapter: 0,
    position: 1,
    title: '',
    task: '',
    law: { clause: null, text: '' },
    limitKmh: 60,
    tiles: road([0, 1, 2, 3]),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: '',
    ...over,
  };
}

type Plan = {
  speed: (time: number, along: number, world: World) => number; // m/s
  lateral?: number; // metres to the right of the route
  cabin?: Cabin;
  path?: (world: World) => RoutePath; // drive somewhere other than the planned route
  seconds?: number;
};

function drive(lvl: SimLevel, plan: Plan): Verdict {
  const course = levelCourse(lvl);
  const path = plan.path?.(course.world) ?? course.world.player.path;
  let along = 4;
  let verdict: Verdict = { status: 'driving', reason: '' };
  for (let t = 0; t < (plan.seconds ?? 120) && verdict.status === 'driving'; t += STEP) {
    const speed = plan.speed(t, along, course.world);
    along += speed * STEP;
    const pose = pointAlong(path, along);
    const right = { x: Math.cos(pose.heading), z: Math.sin(pose.heading) };
    const lateral = plan.lateral ?? 0;
    const car = createVehicle(pose.x + right.x * lateral, pose.z + right.z * lateral, pose.heading);
    car.vLong = speed;
    verdict = course.step(car, plan.cabin ?? START_CABIN, t, STEP);
  }
  return verdict;
}

const steady = (kmh: number) => () => kmh / 3.6;

describe('always-on rules', () => {
  it('passes at the end of the route', () => {
    expect(drive(level({}), { speed: steady(40) })).toEqual({
      status: 'passed',
      reason: 'Зөв жолоодлоо!',
    });
  });

  it('fails at once for going over the limit', () => {
    expect(drive(level({}), { speed: steady(75) }).reason).toBe('Хурд хэтрүүллээ: 60 км/ц.');
  });

  it('fails even 2 km/h over the limit, but not at it', () => {
    expect(drive(level({}), { speed: steady(62) }).reason).toBe('Хурд хэтрүүллээ: 60 км/ц.');
    expect(drive(level({}), { speed: steady(60) }).status).not.toBe('failed');
  });

  it('fails in the oncoming lane', () => {
    expect(drive(level({}), { speed: steady(40), lateral: -3.5 }).reason).toBe(
      'Эсрэг урсгалын эгнээнд орлоо.',
    );
  });

  it('fails off the road', () => {
    expect(drive(level({}), { speed: steady(40), lateral: 5 }).reason).toBe(
      'Зорчих хэсгээс гарлаа.',
    );
  });

  it('fails for hitting a parked car', () => {
    const parked = level({
      traffic: [
        { id: 'p', kind: 'car', route: { at: [0, 1], dir: 'n' }, speedKmh: 20, stopAtM: 20 },
      ],
    });
    expect(drive(parked, { speed: steady(30) }).reason).toBe('Машиныг мөргөлөө.');
  });

  it('fails when time runs out', () => {
    expect(drive(level({ timeLimitS: 10 }), { speed: steady(5) }).reason).toBe('Хугацаа дууслаа.');
  });

  it('fails for leaving a junction the wrong way', () => {
    const lvl = level({ tiles: plus(), player: { at: [0, 0], dir: 'n', turns: ['straight'] } });
    const left = (world: World) => routePath(world.map, { at: [0, 0], dir: 'n', turns: ['left'] });
    expect(drive(lvl, { speed: steady(20), path: left }).reason).toBe('Буруу тийш эргэлээ.');
  });
});

describe('red light', () => {
  const lvl = level({
    tiles: plus({ control: 'light' }),
    light: { greenS: 10, offsetS: 13 },
    rules: ['redLight'],
  });

  it('fails when crossing the stop line on red', () => {
    expect(drive(lvl, { speed: steady(30) }).reason).toBe('Улаан гэрлээр гарлаа.');
  });

  it('passes when waiting at red and going on green', () => {
    const stopM = levelCourse(lvl).world.player.path.crossings[0].stopM;
    const wait = (t: number, along: number) => (t < 15.2 && along + 2.18 > stopM - 1 ? 0 : 8);
    expect(drive(lvl, { speed: wait }).status).toBe('passed');
  });
});

describe('pedestrians', () => {
  const lvl = level({
    tiles: road([0, 1, 2, 3, 4]).map((t) =>
      String(t.at) === '0,2' ? { ...t, crosswalk: true } : t,
    ),
    walkers: [{ id: 'w', crosswalk: 0, fromSide: 'right', triggerM: 20 }], // on the player's half as they arrive
    rules: ['yieldPedestrian'],
  });
  const zebraStart = 100 - 2 - 1; // crosswalk centre is 100 m along

  it("fails for driving onto the crosswalk while the walker is on the player's half", () => {
    expect(drive(lvl, { speed: steady(25) }).reason).toBe('Явган зорчигчид зам тавьсангүй.');
  });

  it("passes once the walker is past the player's half and walking away", () => {
    const waitForHalf = (_t: number, along: number, world: World) =>
      along + 2.18 > zebraStart - 1 && world.walkers[0].x > -0.5 ? 0 : 6;
    expect(drive(lvl, { speed: waitForHalf }).status).toBe('passed');
  });
});

describe('giving way at a junction', () => {
  const lvl = level({
    tiles: plus(),
    player: { at: [0, 1], dir: 'n' },
    traffic: [{ id: 'r', kind: 'car', route: { at: [1, 2], dir: 'w' }, speedKmh: 40 }],
    rules: ['yieldVehicle'],
  });

  it('fails for entering ahead of a car from the right', () => {
    expect(drive(lvl, { speed: steady(36) }).reason).toBe(
      'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
    );
  });

  it('passes after letting it through', () => {
    const stopM = levelCourse(lvl).world.player.path.crossings[0].stopM;
    const wait = (_t: number, along: number, world: World) =>
      along + 2.18 > stopM - 1 && !world.agents[0].done && world.agents[0].x > -6 ? 0 : 8;
    expect(drive(lvl, { speed: wait }).status).toBe('passed');
  });
});

describe('lane rules', () => {
  it('fails for following closer than 1 s', () => {
    const lead = level({
      tiles: road([0, 1, 2, 3, 4, 5, 6, 7]),
      traffic: [{ id: 'l', kind: 'car', route: { at: [0, 1], dir: 'n' }, speedKmh: 40 }],
      rules: ['followDistance'],
    });
    const close = (_t: number, along: number, world: World) =>
      world.agents[0].along + 40 - along > 9 ? 13 : 11; // its path starts 40 m further on
    expect(drive(lead, { speed: close }).reason).toBe('Урд машинаас хэт ойртлоо.');
  });

  const twoLane = plus({ control: 'none' }, 2);

  it('fails for a left turn from the right lane', () => {
    const lvl = level({
      tiles: twoLane,
      player: { at: [0, 0], dir: 'n', turns: ['left'] },
      rules: ['laneForTurn'],
    });
    expect(drive(lvl, { speed: steady(20) }).reason).toBe('Эргэх эгнээнээс эргэсэнгүй.');
  });

  it('fails for a turn without the signal, passes with it', () => {
    const lvl = level({
      tiles: plus(),
      player: { at: [0, 0], dir: 'n', turns: ['right'] },
      rules: ['signal'],
    });
    expect(drive(lvl, { speed: steady(20) }).reason).toBe(
      'Эргэх, эгнээ солихоос өмнө дохио асаасангүй.',
    );
    const signalled = pressCabin(START_CABIN, 'signalRight', 0, 0);
    expect(drive(lvl, { speed: steady(20), cabin: signalled }).status).toBe('passed');
  });

  it('fails for staying in the left lane with the right one free', () => {
    const lvl = level({
      tiles: road([0, 1, 2, 3, 4, 5], { lanes: 2 }),
      player: { at: [0, 0], dir: 'n', lane: 1 },
      rules: ['rightLane'],
    });
    expect(drive(lvl, { speed: steady(40) }).reason).toBe(
      'Баруун эгнээ чөлөөтэй байхад зүүн эгнээгээр явлаа.',
    );
  });

  it('on three lanes fails in the leftmost lane and passes in the middle one', () => {
    const lvl = (lane: number) =>
      level({
        tiles: road([0, 1, 2, 3, 4, 5], { lanes: 3 }),
        player: { at: [0, 0], dir: 'n', lane },
        rules: ['rightLane'],
      });
    expect(drive(lvl(2), { speed: steady(40) }).reason).toBe(
      'Баруун эгнээ чөлөөтэй байхад зүүн эгнээгээр явлаа.',
    );
    expect(drive(lvl(1), { speed: steady(40) }).status).toBe('passed');
  });
});

describe('minimum speed', () => {
  const slowZone = level({
    limitKmh: 80,
    tiles: road([0, 1, 2, 3, 4, 5], { minKmh: 50 }),
    rules: ['minSpeed'],
  });

  it('fails for crawling under the minimum', () => {
    expect(drive(slowZone, { speed: steady(30) }).reason).toBe(
      'Хурдны доод хязгаараас удаан явлаа.',
    );
  });

  it('passes above the minimum', () => {
    expect(drive(slowZone, { speed: steady(60) }).status).toBe('passed');
  });
});

describe('level course', () => {
  it('builds a fresh world for every attempt', () => {
    const lvl = level({});
    const first = levelCourse(lvl);
    const second = levelCourse(lvl);
    const car = createVehicle(first.start.x, first.start.z, first.start.heading);
    for (let i = 0; i < 300; i++) first.step(car, START_CABIN, i * STEP, STEP);
    expect(first.world.time).toBeGreaterThan(4);
    expect(second.world.time).toBe(0);
  });
});

describe('traffic officer', () => {
  const at = (officer: OfficerPhase[], extra: Partial<SimLevel> = {}) =>
    level({ tiles: plus({ control: 'officer', officer }), rules: ['officerSignal'], ...extra });
  const stopM = levelCourse(at([{ pose: 'up', facing: 's' }])).world.player.path.crossings[0].stopM;
  const reason = 'Зохицуулагчийн дохиог зөрчлөө.';

  it('fails for passing his chest while his right arm is forward', () => {
    expect(drive(at([{ pose: 'forward', facing: 's' }]), { speed: steady(30) }).reason).toBe(
      reason,
    );
  });

  it('passes from his side while his arms are out', () => {
    expect(drive(at([{ pose: 'sides', facing: 'e' }]), { speed: steady(30) }).status).toBe(
      'passed',
    );
  });

  it('beats a red light', () => {
    const lvl = at([{ pose: 'sides', facing: 'e' }], {
      light: { greenS: 10, offsetS: 13 },
      rules: ['redLight', 'officerSignal'],
    });
    expect(drive(lvl, { speed: steady(30) }).status).toBe('passed');
  });

  it('does not judge a signal that changes after the car passed the line', () => {
    const phases: OfficerPhase[] = [
      { pose: 'sides', facing: 'e', untilPlayerM: stopM + 3 },
      { pose: 'forward', facing: 's' },
    ];
    expect(drive(at(phases), { speed: steady(30) }).status).toBe('passed');
  });

  it('lets a car that cannot stop go on through a raised arm, but not one that can', () => {
    const late: OfficerPhase[] = [
      { pose: 'sides', facing: 'e', untilPlayerM: stopM - 1 },
      { pose: 'up', facing: 'e' },
    ];
    expect(drive(at(late), { speed: steady(30) }).status).toBe('passed');
    const early: OfficerPhase[] = [
      { pose: 'sides', facing: 'e', untilPlayerM: stopM - 30 },
      { pose: 'up', facing: 'e' },
    ];
    expect(drive(at(early), { speed: steady(30) }).reason).toBe(reason);
  });
});
