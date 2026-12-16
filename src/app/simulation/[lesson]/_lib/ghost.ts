// A test driver for levels: drives the route with the traffic code, either carefully (it must
// pass) or with the one mistake the level is about (it must fail for that reason).
import type { GhostFlaw, RouteDef, RouteTurn, SimLevel } from '@/lib/simLevels/types';
import { pressCabin, START_CABIN, type Cabin } from './cabin';
import { DRIVING, type Verdict } from './course';
import { SIGHT_KMH } from './judge/special';
import { backingGhost } from './ghostBacking';
import { levelCourse } from './levelCourse';
import { LANE_WIDTH, lanesOf } from './map/geometry';
import { pointAlong } from './map/route';
import { createAgent, driveAgent, type Agent, type DriverStyle } from './traffic/driver';
import { carefulStyle } from './traffic/world';
import { createVehicle } from './vehicle';

const STEP = 1 / 60;
const MAX_SECONDS = 180;
const START_ALONG_M = 4;
const REVERSE_MS = 1.5;
const REVERSE_BACK_M = 8;

function lowestMinimum(level: SimLevel): number {
  const minimums = level.tiles.flatMap((tile) =>
    tile.kind === 'road' && tile.minKmh ? [tile.minKmh] : [],
  );
  return Math.min(level.limitKmh, ...minimums);
}

/** At night under a `sightSpeed` rule the careful ghost keeps under what the dipped beam allows. */
function sightStyle(level: SimLevel, flaw?: GhostFlaw): DriverStyle {
  const style = carefulStyle(level);
  const isCapped = level.rules.includes('sightSpeed') && flaw !== 'outrunLights';
  return isCapped ? { ...style, speedKmh: Math.min(style.speedKmh, SIGHT_KMH.low - 5) } : style;
}

function styleFor(level: SimLevel, flaw?: GhostFlaw): DriverStyle {
  const careful = sightStyle(level, flaw);
  switch (flaw) {
    case 'speed': // the level's own limit + 15, ignoring every zone sign
      return { ...careful, speedKmh: level.limitKmh + 15, limitOffsetKmh: 100 };
    case 'noYield':
      return { ...careful, yields: false };
    case 'runRed':
      return { ...careful, obeysLights: false };
    case 'ignoreOfficer':
      return { ...careful, obeysOfficer: false, obeysLights: false };
    case 'followsLight':
      return { ...careful, obeysOfficer: false };
    case 'rollStop':
      return { ...careful, haltsAtStop: false };
    case 'crawl': // 15 km/h under the lowest minimum on the map
      return { ...careful, speedKmh: lowestMinimum(level) - 15 };
    case 'tailgate':
      return { ...careful, timeGapS: 0.4, minGapM: 1 };
    case 'enterBlocked':
      return { ...careful, keepsClear: false };
    case 'noSlow':
      return { ...careful, slowsPast: false };
    case 'outrunLights': // the road's own limit, as if the beam reached far enough
      return { ...careful, limitOffsetKmh: 0 };
    default:
      return careful;
  }
}

const SIGNAL_BEFORE_M = 40;

/** Within signalling reach of its first junction (a wrong-turn ghost going straight on still
 *  signals the turn it was told to take there). */
function nearFirstJunction(ghost: Agent): boolean {
  const first = ghost.path.crossings[0];
  const front = ghost.along + ghost.halfLength;
  return first !== undefined && front < first.endM && first.startM - front < SIGNAL_BEFORE_M;
}

/** Presses Q/E so the cabin shows what the ghost means to do. */
function signalFor(
  cabin: Cabin,
  ghost: Agent,
  flaw: GhostFlaw | undefined,
  time: number,
  planned: RouteTurn | undefined,
): Cabin {
  // A wrong-turn ghost signals the way it was told to go, then turns the other way.
  const plannedSignal = planned === 'right' ? 'right' : planned === 'straight' ? null : 'left';
  const kept = flaw === 'leaveSignal' && ghost.signal === null ? cabin.signal : null;
  const fake =
    flaw === 'falseSignal' && ghost.signal === null && straightSoon(ghost) ? 'right' : null;
  const wanted =
    flaw === 'noSignal'
      ? null
      : flaw === 'wrongTurn' && (ghost.signal || nearFirstJunction(ghost))
        ? planned
          ? plannedSignal
          : null
        : (kept ?? fake ?? ghost.signal);
  if (cabin.signal === wanted) return cabin;
  const side = wanted ?? cabin.signal;
  return pressCabin(cabin, side === 'left' ? 'signalLeft' : 'signalRight', time, ghost.heading);
}

/** A junction it will go straight through starts within 40 m (the falseSignal ghost blinks). */
function straightSoon(ghost: Agent): boolean {
  const front = ghost.along + ghost.halfLength;
  return ghost.path.crossings.some(
    (c) => c.movement.turn === 'straight' && front < c.endM && c.startM - front < 40,
  );
}

const WRONG_TURN: Record<RouteTurn, RouteTurn> = {
  straight: 'right',
  left: 'right',
  right: 'left',
  uturn: 'left',
};

/** The careful ghost passes in the first allowed zone; the badOvertake one in a forbidden one. */
function withPass(level: SimLevel, route: RouteDef, flaw?: GhostFlaw): RouteDef {
  const zone = level.passing?.find(({ allowed }) => allowed === (flaw !== 'badOvertake'));
  return zone ? { ...route, pass: [zone.fromM, zone.toM] } : route;
}

/** The badUTurn ghost turns back in the middle of the first stretch where that is forbidden. */
function withUTurn(level: SimLevel, route: RouteDef, flaw?: GhostFlaw): RouteDef {
  const banned = level.noUTurnM?.[0];
  if (flaw !== 'badUTurn' || !banned) return route;
  return { ...route, uTurnAtM: (banned[0] + banned[1]) / 2 };
}

function routeFor(level: SimLevel, flaw?: GhostFlaw): RouteDef {
  if (flaw && level.flawRoute)
    return withPass(level, { ...level.player, ...level.flawRoute }, flaw);
  const player = withUTurn(level, withPass(level, level.player, flaw), flaw);
  if (flaw === 'wrongLane') return { ...player, laneChange: undefined };
  if (flaw === 'againstRing') return { ...player, againstRing: true };
  if (flaw !== 'wrongTurn' || !player.turns?.length) return player;
  const [first, ...rest] = player.turns;
  return { ...player, turns: [WRONG_TURN[first], ...rest] };
}

/** Belt on; at night dipped lights (or the high beam, for that mistake). */
function startCabin(level: SimLevel, flaw?: GhostFlaw): Cabin {
  let cabin = flaw === 'noBelt' ? START_CABIN : pressCabin(START_CABIN, 'belt', 0, 0);
  if (level.rules.includes('towTriangle') && flaw !== 'noTriangle') {
    cabin = pressCabin(cabin, 'triangle', 0, 0); // on the towed car's back before setting off
  }
  if (flaw === 'towHazard') cabin = pressCabin(cabin, 'hazard', 0, 0);
  if (!level.night || flaw === 'noLights') return cabin;
  cabin = pressCabin(cabin, 'lights', 0, 0);
  return flaw === 'highBeam' ? pressCabin(cabin, 'lights', 0, 0) : cabin;
}

/** Hazard lights once stopped at a goal that asks for them. */
function wantsHazard(level: SimLevel, flaw: GhostFlaw | undefined, ghost: Agent): boolean {
  return level.goal?.hazard === true && flaw !== 'noHazard' && ghost.speed < 1 && ghost.along > 10;
}

/** The warning triangle once standing at a goal that asks for it. */
function wantsTriangle(level: SimLevel, flaw: GhostFlaw | undefined, ghost: Agent): boolean {
  const asks = level.goal?.triangleM !== undefined && flaw !== 'noTriangle';
  return asks && ghost.speed < 0.1 && ghost.along > 10;
}

/** Backs the ghost up along its path at walking pace; true once it is back at `toM`. */
function backUp(ghost: Agent, plan: ReversePlan): boolean {
  ghost.along = Math.max(0, ghost.along - REVERSE_MS * STEP);
  const pose = pointAlong(ghost.path, ghost.along);
  [ghost.x, ghost.z, ghost.heading] = [pose.x, pose.z, pose.heading];
  ghost.speed = -REVERSE_MS;
  if (ghost.along + ghost.halfLength > plan.toM) return false;
  ghost.speed = 0;
  return true;
}

/** Backing up: where the ghost stops first, and how far back it goes (front, route metres). */
type ReversePlan = { atM: number; toM: number };

function reversePlan(level: SimLevel, flaw?: GhostFlaw): ReversePlan | null {
  const banned = level.noReverseM?.[0];
  if (flaw === 'badReverse' && banned) {
    const atM = (banned[0] + banned[1]) / 2;
    return { atM, toM: atM - REVERSE_BACK_M };
  }
  return flaw === 'noStop' ? null : (level.reverse ?? null);
}

/** Where the ghost stops: the goal, the middle of the first no-stopping stretch, or nowhere. */
function stopFor(level: SimLevel, flaw?: GhostFlaw): number | undefined {
  const plan = reversePlan(level, flaw);
  if (plan) return plan.atM;
  const { goal } = level;
  if (!goal || flaw === 'noStop') return undefined;
  const banned = goal.bannedM?.[0];
  return flaw === 'badStop' && banned ? (banned[0] + banned[1]) / 2 : goal.atM;
}

export function ghostDrive(level: SimLevel, flaw?: GhostFlaw): Verdict {
  const course = levelCourse(level);
  const { world } = course;
  const route = routeFor(level, flaw);
  const ghost = createAgent(world.map, {
    id: 'ghost',
    kind: 'player',
    route,
    style: styleFor(level, flaw),
    stopAtM: stopFor(level, flaw),
  });
  ghost.active = true;
  ghost.along = START_ALONG_M;
  const box = ghost.path.crossings[0];
  if (flaw === 'haltInJunction' && box)
    ghost.stopAtM = (box.startM + box.endM) / 2 + ghost.halfLength;
  const firstTile = world.map.byCell.get(`${level.player.at[0]},${level.player.at[1]}`);
  const lateral = flaw === 'oncomingLane' && firstTile ? -lanesOf(firstTile) * LANE_WIDTH : 0;

  const plan = reversePlan(level, flaw);
  const backing = backingGhost(ghost, flaw);
  let phase: 'drive' | 'back' | 'still' = 'drive';
  let cabin = startCabin(level, flaw);
  let verdict = DRIVING;
  for (let t = 0; t < MAX_SECONDS && verdict.status === 'driving'; t += STEP) {
    const isBacking = phase === 'drive' && backing !== null && backing(world, STEP);
    if (phase === 'drive' && !isBacking) driveAgent(world, ghost, world.agents, STEP);
    if (phase === 'back' && plan && backUp(ghost, plan)) phase = 'still';
    const isAtTurn = plan && Math.abs(ghost.along + ghost.halfLength - plan.atM) < 2;
    if (phase === 'drive' && isAtTurn && ghost.speed < 0.05) phase = 'back';
    cabin = signalFor(cabin, ghost, flaw, world.time, level.player.turns?.[0]);
    if (wantsHazard(level, flaw, ghost) && !cabin.hazard) {
      cabin = pressCabin(cabin, 'hazard', world.time, ghost.heading);
    }
    if (flaw === 'darkStop' && ghost.speed < 1 && ghost.along > 10 && cabin.lights !== 'off') {
      cabin = pressCabin(cabin, 'lights', world.time, ghost.heading);
    }
    if (wantsTriangle(level, flaw, ghost) && !cabin.triangle) {
      cabin = pressCabin(cabin, 'triangle', world.time, ghost.heading);
    }
    const right = { x: Math.cos(ghost.heading), z: Math.sin(ghost.heading) };
    const car = createVehicle(
      ghost.x + right.x * lateral,
      ghost.z + right.z * lateral,
      ghost.heading,
    );
    car.vLong = ghost.speed;
    verdict = course.step(car, cabin, t, STEP);
  }
  return verdict;
}
