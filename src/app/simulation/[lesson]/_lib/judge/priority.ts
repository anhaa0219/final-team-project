// Rules about who goes first: lights, junction priority and pedestrians on a crosswalk.
import { hasStopSign } from '../map/autoSigns';
import { mustYield } from '../traffic/driver';
import { lightAllows, lightFor } from '../traffic/lights';
import { isOfficerJunction, officerCall, officerCanStop } from '../traffic/officer';
import { crossed, type Rule } from './context';

const YIELD_WINDOW_S = 3;
const CAR_HALF_LENGTH = 2.0;
const KERB_STEP_M = 1.6; // a walker this far beyond the road edge is stepping on
const OTHER_HALF_REACH_M = 3.5; // a walker this close to the player's half, walking towards it

/** Crossing the stop line against the officer: stop, or a raised arm the car could stop for. */
export const officerSignal: Rule = (ctx, state) => {
  for (const crossing of ctx.world.player.path.crossings) {
    if (!crossed(ctx, state, crossing.stopM)) continue;
    const call = officerCall(ctx.world, crossing.movement);
    const canStop = officerCanStop(ctx.world, crossing.movement.crossId);
    if (call === 'stop' || (call === 'amber' && canStop)) return 'Зохицуулагчийн дохиог зөрчлөө.';
  }
  return null;
};

const LINE_ZONE_M = 6;
const STOPPED_MS = 0.3;

/** At a "STOP" sign: stand still just before the line before entering the junction. */
export const fullStop: Rule = (ctx, state) => {
  for (const crossing of ctx.world.player.path.crossings) {
    if (!hasStopSign(ctx.world.map, crossing.movement)) continue;
    const isAtLine = ctx.front >= crossing.stopM - LINE_ZONE_M && ctx.front <= crossing.stopM + 1;
    if (isAtLine && Math.abs(ctx.car.vLong) < STOPPED_MS) state.haltedAt = crossing.connectorId;
    if (crossed(ctx, state, crossing.startM) && state.haltedAt !== crossing.connectorId) {
      return 'Зогс тэмдгийн өмнө бүрэн зогссонгүй.';
    }
  }
  return null;
};

export const redLight: Rule = (ctx, state) => {
  for (const crossing of ctx.world.player.path.crossings) {
    if (!crossed(ctx, state, crossing.stopM)) continue;
    if (isOfficerJunction(ctx.world.map, crossing.movement.crossId)) continue; // he overrides it
    const { from, turn } = crossing.movement;
    if (!lightAllows(ctx.level.light, from, turn, ctx.world.time)) {
      if (lightFor(ctx.level.light, from, ctx.world.time) === 'red') return 'Улаан гэрлээр гарлаа.';
    }
  }
  return null;
};

/** Checked as the front enters the junction box (a car may wait with its nose past the line). */
export const yieldVehicle: Rule = (ctx, state) => {
  for (const crossing of ctx.world.player.path.crossings) {
    if (!crossed(ctx, state, crossing.startM)) continue;
    if (mustYield(ctx.world, ctx.world.player, crossing, YIELD_WINDOW_S)) {
      return 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.';
    }
  }
  return null;
};

/** The car is on a crosswalk while a walker is on its half, stepping on, or about to reach it. */
export const yieldPedestrian: Rule = ({ world, car }) => {
  for (let index = 0; index < world.map.crosswalks.length; index++) {
    const zebra = world.map.crosswalks[index];
    const walksX = zebra.axis === 'ew';
    const mine = walksX ? car.x - zebra.x : car.z - zebra.z;
    const across = walksX ? car.z - zebra.z : car.x - zebra.x;
    const isOnIt =
      Math.abs(across) <= zebra.depth / 2 + CAR_HALF_LENGTH &&
      Math.abs(mine) <= zebra.halfLength + 1;
    if (!isOnIt) continue;
    const side = mine >= 0 ? 1 : -1;
    for (const walker of world.walkers) {
      if (walker.crosswalk !== index || !walker.walking) continue;
      const position = ((walksX ? walker.x - zebra.x : walker.z - zebra.z) || 0) * side;
      const heading = (walksX ? walker.to.x - walker.from.x : walker.to.z - walker.from.z) * side;
      const isOnMyHalf = position > 0 && position <= zebra.halfLength;
      const isSteppingOn =
        position > zebra.halfLength && position <= zebra.halfLength + KERB_STEP_M && heading < 0;
      const isComing = position <= 0 && position >= -OTHER_HALF_REACH_M && heading > 0;
      if (isOnMyHalf || isSteppingOn || isComing) return 'Явган зорчигчид зам тавьсангүй.';
    }
  }
  return null;
};
