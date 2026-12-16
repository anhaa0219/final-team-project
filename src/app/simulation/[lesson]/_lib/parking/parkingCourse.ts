// A parking level as a Course: no lanes and no route, only what matters between parked cars.
import type { ParkingLot, Pose } from '@/lib/simLevels/parking/types';
import type { SimLevel } from '@/lib/simLevels/types';
import { DRIVING, type Verdict } from '../course';
import { collision } from '../judge/always';
import { bodyOf, overlaps, PLAYER_BODY, type Placed } from '../judge/bodies';
import type { LevelCourse } from '../levelCourse';
import { onAsphalt } from '../map/surface';
import { createWorld, stepWorld, type World } from '../traffic/world';
import type { VehicleState } from '../vehicle';
import { carCorners, checkParking, isParked } from './parkingCheck';

const STOPPED_MS = 0.1;
const SETTLE_S = 1;
const CREEP_KMH = 12; // parking is about steering: the car never races between parked cars
const KERB_OVERHANG_M = 0.7; // bumpers may hang over a kerb, wheels may not climb it

export const HIT_PARKED = 'Зогсож байсан машиныг мөргөлөө.';
export const LEFT_LOT = 'Зогсоолын талбайгаас гарлаа.';

/** Where each parked car stands: a few centimetres and degrees off, as people really park. */
export function parkedPoses({ bays, parked }: ParkingLot): Pose[] {
  return parked.map(({ bay, noseOut }, i) => {
    const { x, z, heading } = bays[bay];
    const off = ((i * 7) % 5) - 2; // -2 … 2, the same on every attempt
    const turn = ((i * 3) % 5) - 2;
    return {
      x: x + off * 0.03,
      z: z - off * 0.03,
      heading: heading + (noseOut ? Math.PI : 0) + turn * 0.008,
    };
  });
}

export function isStopped(car: VehicleState): boolean {
  return Math.abs(car.vLong) < STOPPED_MS;
}

function mistake(level: SimLevel, world: World, parked: Placed[], car: VehicleState) {
  if (world.time > (level.timeLimitS ?? Infinity)) return 'Хугацаа дууслаа.';
  const me = { x: car.x, z: car.z, angle: car.heading };
  const hit = collision({ world, car });
  if (hit) return hit;
  if (parked.some((at) => overlaps(PLAYER_BODY, me, bodyOf('car'), at))) return HIT_PARKED;
  if (carCorners(car).some(({ x, z }) => !onAsphalt(world.map, x, z, KERB_OVERHANG_M)))
    return LEFT_LOT;
  return null;
}

export function parkingCourse(level: SimLevel, lot: ParkingLot): LevelCourse {
  const world = createWorld(level);
  const parked = parkedPoses(lot).map(({ x, z, heading }) => ({ x, z, angle: heading }));
  let stoppedS = 0;

  const judge = (car: VehicleState, dt: number): Verdict => {
    const reason = mistake(level, world, parked, car);
    if (reason) return { status: 'failed', reason };
    stoppedS = isStopped(car) ? stoppedS + dt : 0;
    const isDone =
      stoppedS >= SETTLE_S && isParked(checkParking(car, lot.bays[lot.target], lot.noseOut));
    return isDone ? { status: 'passed', reason: 'Зогсоолд зөв тавилаа!' } : DRIVING;
  };

  return {
    world,
    start: lot.start,
    step: (car, _cabin, _time, dt) => {
      stepWorld(world, { x: car.x, z: car.z, heading: car.heading, speed: car.vLong }, dt);
      return judge(car, dt);
    },
    limitKmh: () => level.limitKmh,
    light: () => 'green',
    creepKmh: CREEP_KMH,
  };
}
