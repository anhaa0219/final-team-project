// Rules about not getting in others' way where no junction rule decides: leave a junction once in
// it, keep the lane in a jam, let an overtaker by, look before turning back or reversing.
import { headingDelta } from '../cabin';
import { cellAt, cellKey, DIR_HEADING, opposite } from '../map/geometry';
import { laneAt, type LaneSpot } from '../map/surface';
import { aheadOf, approaching, overtakerNear } from '../traffic/courtesy';
import type { World } from '../traffic/world';
import type { VehicleState } from '../vehicle';
import type { Rule } from './context';

export const LEAVE_JUNCTION = 'Уулзварт орсныхоо дараа зогсож, уулзварыг хаалаа.';
export const JAM_LANE = 'Түгжрэлтэй үед шаардлагагүй эгнээ сольлоо.';
export const OVERTAKEN_PASS = 'Таныг гүйцэж байхад гүйцэж түрүүлэхээр гарлаа.';
export const OVERTAKEN_SPEED = 'Таныг гүйцэж байхад хурдаа нэмлээ.';
export const YIELD_U_TURN =
  'Буцаж эргэхдээ өөдөөс болон араас ирж буй тээврийн хэрэгсэлд зам тавьсангүй.';
export const YIELD_REVERSE = 'Ухрахдаа бусдад саад учрууллаа.';

const STOPPED_MS = 0.3;
const BOX_GRACE_S = 2;
const JAM_REACH_M = 40;
const JAM_MS = 5; // slower than 18 km/h
const REASON_AHEAD_M = 120; // a turn or a stop this close ahead is a reason to change lanes
const OBSTACLE_AHEAD_M = 40;
const SPEED_UP_KMH = 10;
const ALONGSIDE_M = 10; // an overtaker this close behind is coming alongside: no speeding up
const U_TURN_START_COS = Math.cos(Math.PI / 6); // turned 30° off the road: turning back has begun
const REVERSING_MS = -0.5;

function isInBox(world: World, car: VehicleState): boolean {
  const tile = world.map.byCell.get(cellKey(cellAt(car.x, car.z)));
  return tile?.kind === 'cross' && laneAt(world.map, car.x, car.z) === null;
}

/** Standing still inside a junction box: whoever entered it drives on out (the light changed). */
export const leaveJunction: Rule = ({ world, car, dt }, state) => {
  const isStanding = Math.abs(car.vLong) < STOPPED_MS && isInBox(world, car);
  state.boxS = isStanding ? state.boxS + dt : 0;
  return state.boxS > BOX_GRACE_S ? LEAVE_JUNCTION : null;
};

/** Slow traffic going the car's way around it: every lane is queuing. */
function isJammed(world: World, car: VehicleState): boolean {
  const slow = world.agents.filter((agent) => {
    if (!agent.active || agent.done || agent.speed > JAM_MS) return false;
    if (Math.cos(headingDelta(car.heading, agent.heading)) < 0.7) return false;
    return Math.hypot(agent.x - car.x, agent.z - car.z) < JAM_REACH_M;
  });
  return slow.length >= 2;
}

/** Something standing in the lane the car leaves, just ahead: a breakdown, works. */
function isBlockedAhead(world: World, car: VehicleState, left: LaneSpot): boolean {
  const forward = { x: Math.sin(car.heading), z: -Math.cos(car.heading) };
  return world.agents.some((agent) => {
    if (!agent.active || agent.done || agent.speed > 0.5) return false;
    if (!agent.hazard && agent.kind !== 'works') return false;
    const spot = laneAt(world.map, agent.x, agent.z);
    if (spot?.dir !== left.dir || spot.index !== left.index) return false;
    const ahead = (agent.x - car.x) * forward.x + (agent.z - car.z) * forward.z;
    return ahead > 0 && ahead < OBSTACLE_AHEAD_M;
  });
}

/** In a jam a lane change is only for turning, turning back, stopping or going round something. */
export const jamLane: Rule = ({ world, level, lane, car, front }, state) => {
  const before = state.lane;
  if (!lane || !before || before.dir !== lane.dir || before.index === lane.index) return null;
  if (lane.index < 0 || before.index < 0 || !isJammed(world, car)) return null;
  const isSoon = (atM: number) => atM > front - 1 && atM - front < REASON_AHEAD_M;
  const toRight = lane.index < before.index;
  const turnsSoon = world.player.path.crossings.some(({ movement, startM }) => {
    const isThatWay = toRight ? movement.turn === 'right' : movement.turn !== 'right';
    return movement.turn !== 'straight' && isThatWay && isSoon(startM);
  });
  const stopsSoon = level.goal !== undefined && isSoon(level.goal.atM);
  if (turnsSoon || stopsSoon || isBlockedAhead(world, car, before)) return null;
  return JAM_LANE;
};

/** Someone overtaking the car: do not pull out to pass yourself, do not speed up. */
export const beingPassed: Rule = ({ world, car, lane, routeDir }, state) => {
  const overtaker = overtakerNear(world, null, car, routeDir);
  if (lane && !lane.shared && lane.index >= 0 && lane.dir === opposite(routeDir) && overtaker) {
    return OVERTAKEN_PASS;
  }
  if (!overtaker || aheadOf(car, overtaker) < -ALONGSIDE_M) {
    state.overtakenKmh = null;
    return null;
  }
  const kmh = Math.abs(car.vLong) * 3.6;
  state.overtakenKmh = state.overtakenKmh ?? kmh;
  return kmh > state.overtakenKmh + SPEED_UP_KMH ? OVERTAKEN_SPEED : null;
};

/** As the car starts to turn back off the road's line, nobody may be coming at it. */
export const yieldUTurn: Rule = ({ world, level, car }, state) => {
  if (state.uTurnChecked || isInBox(world, car)) return null;
  const along = Math.cos(car.heading - DIR_HEADING[level.player.dir]);
  if (along > U_TURN_START_COS || along < -U_TURN_START_COS) return null;
  state.uTurnChecked = true;
  return approaching(world, null, car) ? YIELD_U_TURN : null;
};

/** Backing up while someone is coming at the car. */
export const yieldReverse: Rule = ({ world, car }) =>
  car.vLong < REVERSING_MS && approaching(world, null, car) ? YIELD_REVERSE : null;
