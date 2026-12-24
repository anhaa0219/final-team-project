// A parking level as a Course: no lanes and no route, only what matters between parked cars.
import type {
  ParkingLot,
  ParkingTask,
  Pose,
  Solid,
  SolidKind,
} from '@/lib/simLevels/parking/types';
import type { SimLevel } from '@/lib/simLevels/types';
import { DRIVING, type Verdict } from '../course';
import { collision } from '../judge/always';
import { bodyOf, overlaps, PLAYER_BODY, type Body, type Placed } from '../judge/bodies';
import type { LevelCourse } from '../levelCourse';
import { onAsphalt } from '../map/surface';
import { createWorld, stepWorld, type World } from '../traffic/world';
import type { VehicleState } from '../vehicle';
import { carCorners, checkTask, isParked, isWithin } from './parkingCheck';
import { createPassers, hitPasser, stepPassers, type Passer } from './passers';

const STOPPED_MS = 0.1;
const SETTLE_S = 1;
const CREEP_KMH = 12; // parking is about steering: the car never races between parked cars
const KERB_OVERHANG_M = 0.7; // bumpers may hang over a kerb, wheels may not climb it
const DEG = Math.PI / 180;

export const HIT_PARKED = 'Зогсож байсан машиныг мөргөлөө.';
export const LEFT_LOT = 'Зогсоолын талбайгаас гарлаа.';
const HIT_SOLID: Record<SolidKind, string> = {
  wall: 'Хана мөргөлөө.',
  pillar: 'Багана мөргөлөө.',
  fence: 'Хашаа мөргөлөө.',
  bin: 'Хогийн сав мөргөлөө.',
  garage: 'Гражийн хана мөргөлөө.',
  door: 'Гражийн хаалга мөргөлөө.',
};
const DONE: Record<ParkingTask['kind'], string> = {
  park: 'Зогсоолд зөв тавилаа!',
  leave: 'Зогсоолоос аюулгүй гарлаа!',
};

/** What the 3D scene and the parking display follow while the level runs. */
export type ParkingState = { taskIndex: number; passers: Passer[] };

/** Where each parked car stands: a few centimetres and degrees off, as people really park. */
export function parkedPoses({ bays, parked }: ParkingLot): Pose[] {
  return parked.map(({ bay, noseOut, shiftM = 0, turnDeg = 0 }, i) => {
    const { x, z, heading } = bays[bay];
    const off = ((i * 7) % 5) - 2; // -2 … 2, the same on every attempt
    const turn = ((i * 3) % 5) - 2;
    return {
      x: x + off * 0.03 + Math.cos(heading) * shiftM,
      z: z - off * 0.03 + Math.sin(heading) * shiftM,
      heading: heading + (noseOut ? Math.PI : 0) + turn * 0.008 + turnDeg * DEG,
    };
  });
}

export function isStopped(car: VehicleState): boolean {
  return Math.abs(car.vLong) < STOPPED_MS;
}

type Obstacle = { at: Placed; body: Body; reason: string };

/** Everything that never moves: the parked cars, walls, pillars, bins. */
function obstaclesOf(lot: ParkingLot): Obstacle[] {
  const cars = parkedPoses(lot).map(({ x, z, heading }) => ({
    at: { x, z, angle: heading },
    body: bodyOf('car'),
    reason: HIT_PARKED,
  }));
  const solids = (lot.solids ?? []).map(({ minX, maxX, minZ, maxZ, kind }: Solid) => ({
    at: { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, angle: 0 },
    body: { halfWidth: (maxX - minX) / 2, halfLength: (maxZ - minZ) / 2, name: '' },
    reason: HIT_SOLID[kind],
  }));
  return [...cars, ...solids];
}

function crash(level: SimLevel, world: World, still: Obstacle[], car: VehicleState): string | null {
  if (world.time > (level.timeLimitS ?? Infinity)) return 'Хугацаа дууслаа.';
  const me = { x: car.x, z: car.z, angle: car.heading };
  const hit = collision({ world, car });
  if (hit) return hit;
  const touched = still.find(({ at, body }) => overlaps(PLAYER_BODY, me, body, at));
  if (touched) return touched.reason;
  const isOff = carCorners(car).some(({ x, z }) => !onAsphalt(world.map, x, z, KERB_OVERHANG_M));
  return isOff ? LEFT_LOT : null;
}

export function parkingCourse(level: SimLevel, lot: ParkingLot): LevelCourse {
  const world = createWorld(level);
  const still = obstaclesOf(lot);
  const state: ParkingState = { taskIndex: 0, passers: createPassers(lot.passers) };
  let stoppedS = 0;

  const fail = (reason: string): Verdict => ({ status: 'failed', reason });

  const judge = (car: VehicleState, dt: number): Verdict => {
    stoppedS = isStopped(car) ? stoppedS + dt : 0;
    const isSettled = stoppedS >= SETTLE_S;
    const banned = lot.banned?.find(({ bay }) => isSettled && isWithin(lot.bays[bay], car));
    if (banned) return fail(banned.reason);
    const task = lot.tasks[state.taskIndex];
    const isDone = (task.kind === 'leave' || isSettled) && isParked(checkTask(car, task));
    if (!isDone) return DRIVING;
    if (state.taskIndex === lot.tasks.length - 1)
      return { status: 'passed', reason: DONE[task.kind] };
    state.taskIndex += 1;
    stoppedS = 0;
    return DRIVING;
  };

  return {
    world,
    parking: state,
    start: lot.start,
    step: (car, _cabin, _time, dt) => {
      const pose = { x: car.x, z: car.z, heading: car.heading, speed: car.vLong };
      stepWorld(world, pose, dt);
      const cutIn = stepPassers(state.passers, pose, world.time, dt);
      const reason = crash(level, world, still, car) ?? hitPasser(state.passers, pose) ?? cutIn;
      return reason ? fail(reason) : judge(car, dt);
    },
    limitKmh: () => level.limitKmh,
    light: () => 'green',
    room: lot.isRoom ? lot.roof : undefined,
    creepKmh: CREEP_KMH,
  };
}
