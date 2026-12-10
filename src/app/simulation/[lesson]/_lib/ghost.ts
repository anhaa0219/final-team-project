// A test driver for levels: drives the route with the traffic code, either carefully (it must
// pass) or with the one mistake the level is about (it must fail for that reason).
import type { GhostFlaw, RouteDef, SimLevel, Turn } from '@/lib/simLevels/types';
import { pressCabin, START_CABIN, type Cabin } from './cabin';
import { DRIVING, type Verdict } from './course';
import { levelCourse } from './levelCourse';
import { LANE_WIDTH, lanesOf } from './map/geometry';
import { createAgent, driveAgent, type Agent, type DriverStyle } from './traffic/driver';
import { carefulStyle } from './traffic/world';
import { createVehicle } from './vehicle';

const STEP = 1 / 60;
const MAX_SECONDS = 180;
const START_ALONG_M = 4;

function styleFor(level: SimLevel, flaw?: GhostFlaw): DriverStyle {
  const careful = carefulStyle(level);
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
    case 'tailgate':
      return { ...careful, timeGapS: 0.4, minGapM: 1 };
    default:
      return careful;
  }
}

/** Presses Q/E so the cabin shows what the ghost means to do. */
function signalFor(
  cabin: Cabin,
  ghost: Agent,
  flaw: GhostFlaw | undefined,
  time: number,
  planned: Turn | undefined,
): Cabin {
  // A wrong-turn ghost signals the way it was told to go, then turns the other way.
  const plannedSignal = planned === 'left' || planned === 'right' ? planned : null;
  const wanted =
    flaw === 'noSignal'
      ? null
      : flaw === 'wrongTurn' && ghost.signal
        ? plannedSignal
        : ghost.signal;
  if (cabin.signal === wanted) return cabin;
  const side = wanted ?? cabin.signal;
  return pressCabin(cabin, side === 'left' ? 'signalLeft' : 'signalRight', time, ghost.heading);
}

const WRONG_TURN: Record<Turn, Turn> = { straight: 'right', left: 'right', right: 'left' };

function routeFor(level: SimLevel, flaw?: GhostFlaw): RouteDef {
  const { player } = level;
  if (flaw === 'wrongLane') return { ...player, laneChange: undefined };
  if (flaw !== 'wrongTurn' || !player.turns?.length) return player;
  const [first, ...rest] = player.turns;
  return { ...player, turns: [WRONG_TURN[first], ...rest] };
}

/** Belt on; at night dipped lights (or the high beam, for that mistake). */
function startCabin(level: SimLevel, flaw?: GhostFlaw): Cabin {
  let cabin = flaw === 'noBelt' ? START_CABIN : pressCabin(START_CABIN, 'belt', 0, 0);
  if (!level.night || flaw === 'noLights') return cabin;
  cabin = pressCabin(cabin, 'lights', 0, 0);
  return flaw === 'highBeam' ? pressCabin(cabin, 'lights', 0, 0) : cabin;
}

/** Hazard lights once stopped at a goal that asks for them. */
function wantsHazard(level: SimLevel, flaw: GhostFlaw | undefined, ghost: Agent): boolean {
  return level.goal?.hazard === true && flaw !== 'noHazard' && ghost.speed < 1 && ghost.along > 10;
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
    stopAtM: level.goal && flaw !== 'noStop' ? level.goal.atM : undefined,
  });
  ghost.active = true;
  ghost.along = START_ALONG_M;
  const firstTile = world.map.byCell.get(`${level.player.at[0]},${level.player.at[1]}`);
  const lateral = flaw === 'oncomingLane' && firstTile ? -lanesOf(firstTile) * LANE_WIDTH : 0;

  let cabin = startCabin(level, flaw);
  let verdict = DRIVING;
  for (let t = 0; t < MAX_SECONDS && verdict.status === 'driving'; t += STEP) {
    driveAgent(world, ghost, world.agents, STEP);
    cabin = signalFor(cabin, ghost, flaw, world.time, level.player.turns?.[0]);
    if (wantsHazard(level, flaw, ghost) && !cabin.hazard) {
      cabin = pressCabin(cabin, 'hazard', world.time, ghost.heading);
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
