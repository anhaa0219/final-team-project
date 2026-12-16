// Rules about which part of the road may be used: painted lane arrows, bus lanes, the shoulder,
// cycle lanes, the shared middle lane of a three-lane road, and the signal left on afterwards.
import { arrowTurn, cellAt, cellKey } from '../map/geometry';
import { crossTileOf } from '../traffic/yielding';
import { speedKmh } from '../vehicle';
import { crossed, type Rule, type RuleContext } from './context';

export const LANE_ARROW = 'Эгнээний сумны заасан чиглэлээр явсангүй.';
export const BUS_LANE = 'Автобусны эгнээгээр явлаа.';
export const SHOULDER = 'Хөвөөгөөр явлаа.';
export const BIKE_LANE = 'Дугуйн эгнээгээр явлаа.';
export const MIDDLE_LANE = 'Дунд эгнээгээр зөвшөөрөлгүй явлаа.';
export const SIGNAL_LEFT_ON = 'Үйлдлээ хийсний дараа дохиог унтраасангүй.';
export const SOLID_LANE = 'Эгнээ хоорондын үргэлжилсэн шугам давлаа.';

const BUS_GRACE_S = 1.5;
const TURN_SOON_M = 60;
const STRIP_REACH_M: Record<string, number> = { shoulder: 50, bike: 15, parking: 1000 };
const MIDDLE_GRACE_S = 5;
const IDLE_SIGNAL_S = 6;
const MANOEUVRE_SOON_M = 60;

/** Into a junction only the way the arrow painted on the lane allows (turning back: left). */
export const laneArrow: Rule = (ctx, state) => {
  for (const crossing of ctx.world.player.path.crossings) {
    if (!crossed(ctx, state, crossing.startM) || !state.lane) continue;
    const tile = crossTileOf(ctx.world, crossing.movement.crossId);
    const arrows = tile?.arrows?.[crossing.movement.from];
    const allowed = arrows?.[state.lane.index];
    if (allowed && !allowed.includes(arrowTurn(crossing.movement.turn))) return LANE_ARROW;
  }
  return null;
};

/** A turn of this kind starts within `reach` metres of the car's front. */
function turnSoon(ctx: RuleContext, turns: string[], reach: number): boolean {
  return ctx.world.player.path.crossings.some(
    (c) =>
      turns.includes(c.movement.turn) && c.startM > ctx.front - 1 && c.startM - ctx.front < reach,
  );
}

/** A bus lane may only be entered where its line is dashed, to turn right soon after. */
export const busLane: Rule = (ctx, state) => {
  const { lane, routeDir, world, car, dt } = ctx;
  const tile = world.map.byCell.get(cellKey(cellAt(car.x, car.z)));
  // dashed before the junction; the last metres up to the box count with it
  const isDashed = tile?.kind === 'cross' || (tile?.kind === 'road' && tile.busLane === 'dashed');
  const isIn = lane?.bus === true && lane.dir === routeDir;
  const isAllowed = isDashed && turnSoon(ctx, ['right'], TURN_SOON_M);
  state.busS = isIn && !isAllowed ? state.busS + dt : 0;
  return state.busS > BUS_GRACE_S ? BUS_LANE : null;
};

/** Pulling onto a strip to stop is fine; driving along it is not. */
function stripRule(kind: 'shoulder' | 'bike', reason: string): Rule {
  return ({ lane, car, dt }, state) => {
    const isOn = lane?.index === -1 && lane.strip === kind;
    state.stripM = isOn ? state.stripM + Math.abs(car.vLong) * dt : 0;
    return state.stripM > STRIP_REACH_M[kind] ? reason : null;
  };
}

export const shoulder = stripRule('shoulder', SHOULDER);
export const bikeLane = stripRule('bike', BIKE_LANE);

/** The shared middle lane: to overtake (where passing is allowed) or to turn left soon. */
export const middleLane: Rule = (ctx, state) => {
  const { lane, level, front, dt } = ctx;
  const isPassing = (level.passing ?? []).some(
    (zone) => zone.allowed && front >= zone.fromM && front <= zone.toM,
  );
  const hasReason = isPassing || turnSoon(ctx, ['left', 'uturn'], TURN_SOON_M + 20);
  state.middleS = lane?.shared && !hasReason ? state.middleS + dt : 0;
  return state.middleS > MIDDLE_GRACE_S ? MIDDLE_LANE : null;
};

/** The signal goes off once the manoeuvre is over (it does by itself after a real turn). */
export const signalOff: Rule = (ctx, state) => {
  const { cabin, world, front, dt, car } = ctx;
  const change = world.level.player.laneChange;
  const changeSoon =
    change !== undefined &&
    change.afterM + 30 - front > -5 &&
    change.afterM - front < MANOEUVRE_SOON_M;
  const isIdle =
    cabin.signal !== null &&
    speedKmh(car) > 5 &&
    !changeSoon &&
    !turnSoon(ctx, ['left', 'right', 'uturn'], MANOEUVRE_SOON_M);
  state.idleSignalS = isIdle ? state.idleSignalS + dt : 0;
  return state.idleSignalS > IDLE_SIGNAL_S ? SIGNAL_LEFT_ON : null;
};

/** No changing lanes across a solid line between lanes of one direction. */
export const laneLine: Rule = ({ world, lane, car }, state) => {
  const before = state.lane;
  if (!lane || !before || before.dir !== lane.dir || before.index === lane.index) return null;
  if (before.index < 0 || lane.index < 0) return null; // onto a strip: the strip rules judge it
  const tile = world.map.byCell.get(cellKey(cellAt(car.x, car.z)));
  return tile?.kind === 'road' && tile.solidLanes ? SOLID_LANE : null;
};
