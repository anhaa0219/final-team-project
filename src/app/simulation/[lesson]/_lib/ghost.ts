// A test driver for levels: drives the route with the traffic code, either carefully (it must
// pass) or with the one mistake the level is about (it must fail for that reason).
import type { GhostFlaw, SimLevel } from '@/lib/simLevels/types';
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
function signalFor(cabin: Cabin, ghost: Agent, flaw: GhostFlaw | undefined, time: number): Cabin {
  const wanted = flaw === 'noSignal' ? null : ghost.signal;
  if (cabin.signal === wanted) return cabin;
  const side = wanted ?? cabin.signal;
  return pressCabin(cabin, side === 'left' ? 'signalLeft' : 'signalRight', time, ghost.heading);
}

export function ghostDrive(level: SimLevel, flaw?: GhostFlaw): Verdict {
  const course = levelCourse(level);
  const { world } = course;
  const route = flaw === 'wrongLane' ? { ...level.player, laneChange: undefined } : level.player;
  const ghost = createAgent(world.map, {
    id: 'ghost',
    kind: 'player',
    route,
    style: styleFor(level, flaw),
  });
  ghost.active = true;
  ghost.along = START_ALONG_M;
  const firstTile = world.map.byCell.get(`${level.player.at[0]},${level.player.at[1]}`);
  const lateral = flaw === 'oncomingLane' && firstTile ? -lanesOf(firstTile) * LANE_WIDTH : 0;

  let cabin = START_CABIN;
  let verdict = DRIVING;
  for (let t = 0; t < MAX_SECONDS && verdict.status === 'driving'; t += STEP) {
    driveAgent(world, ghost, world.agents, STEP);
    cabin = signalFor(cabin, ghost, flaw, world.time);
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
