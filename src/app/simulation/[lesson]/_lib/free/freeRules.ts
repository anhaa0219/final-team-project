// Mistakes in the free drive. Unlike a level's judge these never end the drive, and they look only
// at where the car is: there is no planned route to compare with.
import { START_RULES, type RuleContext } from '../judge/context';
import { collision } from '../judge/always';
import { yieldPedestrian } from '../judge/priority';
import type { Cabin } from '../cabin';
import { DIR_HEADING, DIR_VECTOR, LANE_WIDTH, lanesOf, nearestDir, rightOf } from '../map/geometry';
import { laneAt, limitAt, onAsphalt } from '../map/surface';
import { HALF_LENGTH } from '../traffic/driver';
import { lightFor } from '../traffic/lights';
import type { World } from '../traffic/world';
import { speedKmh, type VehicleState } from '../vehicle';
import type { MistakeKind } from './freeStore';

const SPEED_SLACK_KMH = 5; // a first drive: only clear speeding counts
const SPEED_GRACE_S = 1;
const WRONG_WAY_GRACE_S = 1.2;
const OFF_ROAD_M = 1; // the centre of the car this far past the asphalt edge
const MOVING_MS = 1;
const SAFE_AFTER_RESPAWN_S = 2;
const REPEAT_S = 8; // the same mistake is told at most this often

type Judge = (car: VehicleState, cabin: Cabin, dt: number) => MistakeKind | null;

/** Did the nose pass a stop line whose light is red, going the way the line faces? */
function passedRed(world: World, car: VehicleState, before: { x: number; z: number } | null) {
  if (!before || car.vLong < 0) return false;
  const nose = noseOf(car);
  return world.map.stopLines.some((line) => {
    const tile = world.map.byCell.get(line.crossId.slice(1));
    if (tile?.kind !== 'cross' || tile.control !== 'light') return false;
    const [ahead, right] = [DIR_VECTOR[line.dir], rightOf(line.dir)];
    const along = (p: { x: number; z: number }) =>
      (p.x - line.x) * ahead.x + (p.z - line.z) * ahead.z;
    if (along(before) >= 0 || along(nose) < 0 || along(nose) > 2) return false;
    const aside = Math.abs((nose.x - line.x) * right.x + (nose.z - line.z) * right.z);
    if (aside > (lanesOf(tile) * LANE_WIDTH) / 2) return false;
    if (Math.cos(car.heading - DIR_HEADING[line.dir]) < 0.5) return false;
    return lightFor(world.level.light, line.dir, world.time) === 'red';
  });
}

function noseOf(car: VehicleState) {
  return {
    x: car.x + Math.sin(car.heading) * HALF_LENGTH.player,
    z: car.z - Math.cos(car.heading) * HALF_LENGTH.player,
  };
}

function isWrongWay(world: World, car: VehicleState): boolean {
  const lane = laneAt(world.map, car.x, car.z);
  return lane !== null && Math.cos(car.heading - DIR_HEADING[lane.dir]) < -0.7;
}

export function createFreeRules(world: World): Judge {
  const lastTold = new Map<MistakeKind, number>();
  let [fastS, wrongS, safeUntil] = [0, 0, 0];
  let nose: { x: number; z: number } | null = null;

  const look: Judge = (car, cabin, dt) => {
    const before = nose;
    nose = noseOf(car);
    const isMoving = Math.abs(car.vLong) > MOVING_MS;
    if (!onAsphalt(world.map, car.x, car.z, OFF_ROAD_M)) return 'offRoad';
    const ctx: RuleContext = {
      world,
      level: world.level,
      car,
      cabin,
      dt,
      front: 0,
      lane: null,
      routeDir: nearestDir(car.heading),
    };
    // Standing still is never the player's crash: whoever drives into them is to blame.
    if (isMoving && world.time >= safeUntil && collision(ctx, START_RULES)) return 'crash';
    if (passedRed(world, car, before)) return 'redLight';
    if (isMoving && yieldPedestrian(ctx, START_RULES)) return 'pedestrian';
    const isFast = speedKmh(car) > limitAt(world.map, car.x, car.z) + SPEED_SLACK_KMH;
    fastS = isFast ? fastS + dt : 0;
    wrongS = car.vLong > MOVING_MS && isWrongWay(world, car) ? wrongS + dt : 0;
    if (wrongS > WRONG_WAY_GRACE_S) return 'wrongWay';
    return fastS > SPEED_GRACE_S ? 'speed' : null;
  };

  return (car, cabin, dt) => {
    const kind = look(car, cabin, dt);
    if (!kind) return null;
    if (kind === 'crash' || kind === 'offRoad') {
      // The car is moved back onto a lane: start afresh there.
      [fastS, wrongS, nose, safeUntil] = [0, 0, null, world.time + SAFE_AFTER_RESPAWN_S];
      return kind;
    }
    const isNew = world.time - (lastTold.get(kind) ?? -Infinity) >= REPEAT_S;
    lastTold.set(kind, world.time); // while it goes on it stays one mistake
    return isNew ? kind : null;
  };
}
