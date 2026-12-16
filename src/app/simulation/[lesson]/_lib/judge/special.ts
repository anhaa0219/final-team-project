// Rules about towing, special vehicles and the driver's signals: the triangle on a towed car with
// broken hazard lights, no hazard lights on the towing car, passing a standing police car or
// school bus slowly, no misleading turn signal, no place inside a convoy, and at night a speed
// that can stop within the reach of the headlights.
import { headingDelta } from '../cabin';
import { laneAt } from '../map/surface';
import { isOverLimit } from '../speedLimit';
import { slowStretches } from '../traffic/waits';
import { speedKmh } from '../vehicle';
import { isJunctionTurn } from './lanes';
import { crossed, type Rule } from './context';

export const TOW_TRIANGLE = 'Чирүүлж буй машины ард ослын зогсолтын тэмдэг бэхэлсэнгүй.';
export const TOW_HAZARD = 'Чирч яваа машинд ослын дохио асаалаа.';
export const SLOW_PAST = 'Зогсож буй машины хажуугаар хурдаа хасалгүй өнгөрлөө.';
export const FALSE_SIGNAL = 'Чиг заах дохиог буруу өглөө.';
export const CONVOY = 'Зохион байгуулалттай цуваанд байр эзэллээ.';
export const SIGHT_SPEED = 'Гэрлийн тусах зайдаа зогсож чадахгүй хурдтай явлаа.';

/** The fastest speed that still stops within the beam: dipped ~50 m, high ~100 m. */
export const SIGHT_KMH = { low: 70, high: 100 } as const;

const MOVING_MS = 1.5;
const CONVOY_GAP_M = 60; // a convoy member this close ahead and another behind: inside it
const SIGHT_GRACE_S = 1;

/** Towing a car whose hazard lights are broken: its warning triangle (T) goes on before moving. */
export const towTriangle: Rule = ({ car, cabin }) =>
  !cabin.triangle && Math.abs(car.vLong) > MOVING_MS ? TOW_TRIANGLE : null;

/** Only the towed car runs its hazard lights; on the towing car they would hide its signals. */
export const towHazard: Rule = ({ level, car, cabin }) =>
  level.towing === true && cabin.hazard && Math.abs(car.vLong) > MOVING_MS ? TOW_HAZARD : null;

/** Past a standing vehicle that asks for it, no faster than its `slowPastKmh`. */
export const slowPast: Rule = ({ world, car, front }) => {
  for (const stretch of slowStretches(world, world.player.path, world.player)) {
    const isIn = front >= stretch.fromM && front <= stretch.toM;
    if (isIn && isOverLimit(speedKmh(car), stretch.kmh)) return SLOW_PAST;
  }
  return null;
};

/** Entering a junction, the signal shows the turn made: none going straight, no wrong side. */
export const signalMatch: Rule = (ctx, state) => {
  const { world, cabin } = ctx;
  for (const crossing of world.player.path.crossings) {
    if (!crossed(ctx, state, crossing.startM) || cabin.signal === null) continue;
    const { turn } = crossing.movement;
    if (turn === 'straight') return FALSE_SIGNAL;
    if (!isJunctionTurn(world, crossing)) continue;
    if (cabin.signal !== (turn === 'right' ? 'right' : 'left')) return FALSE_SIGNAL;
  }
  return null;
};

/** In a lane with a convoy member (a siren or its escort) just ahead and another just behind. */
export const convoy: Rule = ({ world, lane, car }) => {
  if (!lane || lane.index < 0) return null;
  const forward = { x: Math.sin(car.heading), z: -Math.cos(car.heading) };
  let isAhead = false;
  let isBehind = false;
  for (const agent of world.agents) {
    if (!agent.active || agent.done || !agent.siren || agent.kind === 'train') continue;
    if (Math.cos(headingDelta(car.heading, agent.heading)) < 0.5) continue;
    const spot = laneAt(world.map, agent.x, agent.z);
    if (spot?.dir !== lane.dir || spot.index !== lane.index) continue;
    const ahead = (agent.x - car.x) * forward.x + (agent.z - car.z) * forward.z;
    if (ahead > 0 && ahead < CONVOY_GAP_M) isAhead = true;
    if (ahead < 0 && ahead > -CONVOY_GAP_M) isBehind = true;
  }
  return isAhead && isBehind ? CONVOY : null;
};

/** At night the stopping distance must fit in the beam: with dipped lights about 70 km/h. */
export const sightSpeed: Rule = ({ level, car, cabin, dt }, state) => {
  const sightKmh = cabin.lights === 'high' ? SIGHT_KMH.high : SIGHT_KMH.low;
  const isTooFast = level.night === true && isOverLimit(speedKmh(car), sightKmh);
  state.sightS = isTooFast ? state.sightS + dt : 0;
  return state.sightS > SIGHT_GRACE_S ? SIGHT_SPEED : null;
};
