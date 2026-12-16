// Rules checked on every level: crashes, leaving the road, speed, the oncoming lane, the route.
import { cellCentre, DIR_HEADING, opposite, turnTo } from '../map/geometry';
import { limitAt, minimumAt, onAsphalt } from '../map/surface';
import { speedKmh } from '../vehicle';
import { bodyOf, overlaps, PLAYER_BODY, WALKER_BODY } from './bodies';
import type { Rule, RuleContext } from './context';
import type { Dir } from '@/lib/simLevels/types';
import { isOverLimit } from '../speedLimit';

const SPEED_TOLERANCE_KMH = 3;
const WRONG_WAY_GRACE_S = 0.5;
const OFF_ROAD_MARGIN_M = 0.5;

export const timeout: Rule = ({ world, level }) => {
  const limit = level.timeLimitS ?? Math.round(world.player.path.length / 5) + 30;
  return world.time > limit ? 'Хугацаа дууслаа.' : null;
};

export const collision = ({ world, car }: Pick<RuleContext, 'world' | 'car'>): string | null => {
  const me = { x: car.x, z: car.z, angle: car.heading };
  for (const agent of world.agents) {
    if (!agent.active || agent.done) continue;
    const body = bodyOf(agent.kind);
    if (overlaps(PLAYER_BODY, me, body, { x: agent.x, z: agent.z, angle: agent.heading })) {
      return `${body.name} мөргөлөө.`;
    }
  }
  for (const walker of world.walkers) {
    if (
      overlaps(PLAYER_BODY, me, WALKER_BODY, { x: walker.x, z: walker.z, angle: walker.heading })
    ) {
      return `${WALKER_BODY.name} мөргөлөө.`;
    }
  }
  return null;
};

export const offRoad: Rule = ({ world, car }) =>
  onAsphalt(world.map, car.x, car.z, OFF_ROAD_MARGIN_M) ? null : 'Зорчих хэсгээс гарлаа.';

// Passing a sign that lowers the limit gives this long to brake down to it.
const SLOW_DOWN_S = 1;

/** Over the limit fails at once, except in the short braking window after a lower-limit sign. */
export const speeding: Rule = ({ world, level, car, dt }, state) => {
  const limit = Math.min(limitAt(world.map, car.x, car.z), level.capKmh ?? Infinity);
  const isLower = state.limitKmh !== null && limit < state.limitKmh;
  state.slowDownS = isLower ? SLOW_DOWN_S : Math.max(0, state.slowDownS - dt);
  state.limitKmh = limit;
  if (state.slowDownS > 0 || !isOverLimit(speedKmh(car), limit)) return null;
  return `Хурд хэтрүүллээ: ${limit} км/ц.`;
};

export const PASS_BANNED = 'Гүйцэж түрүүлэхийг хориглосон газар гүйцлээ.';

const TURNING_COS = Math.cos(Math.PI / 4);

/** Turning back counts where the car first faces against the start direction. */
export const uTurnPlace: Rule = ({ level, car, front }, state) => {
  if (!level.noUTurnM || state.turnedBack) return null;
  if (Math.cos(car.heading - DIR_HEADING[level.player.dir]) >= 0) return null;
  state.turnedBack = true;
  const isBanned = level.noUTurnM.some(([from, to]) => front >= from && front <= to);
  return isBanned ? 'Буцаж эргэхийг хориглосон газар эргэлээ.' : null;
};

/** The oncoming lane is wrong (not while turning across it), except to pass where allowed. */
const SLOW_GRACE_S = 4;

/** Level rule: not slower than a blue "minimum speed" sign asks. */
export const minSpeed: Rule = ({ world, car, dt }, state) => {
  const minimum = minimumAt(world.map, car.x, car.z);
  const isSlow = minimum !== null && speedKmh(car) < minimum - SPEED_TOLERANCE_KMH;
  state.slowS = isSlow ? state.slowS + dt : 0;
  return state.slowS > SLOW_GRACE_S ? 'Хурдны доод хязгаараас удаан явлаа.' : null;
};

export const keepRight: Rule = ({ level, car, lane, routeDir, front, dt }, state) => {
  const isAcross = Math.cos(car.heading - DIR_HEADING[routeDir]) < TURNING_COS;
  const isWrongWay = lane !== null && !lane.shared && lane.dir === opposite(routeDir) && !isAcross;
  state.wrongWayS = isWrongWay ? state.wrongWayS + dt : 0;
  if (state.wrongWayS <= WRONG_WAY_GRACE_S) return null;
  const zone = level.passing?.find(({ fromM, toM }) => front >= fromM && front <= toM);
  if (!zone) return 'Эсрэг урсгалын эгнээнд орлоо.';
  return zone.allowed ? null : PASS_BANNED;
};

function exitSide(dx: number, dz: number): Dir {
  if (Math.abs(dx) > Math.abs(dz)) return dx > 0 ? 'e' : 'w';
  return dz > 0 ? 's' : 'n';
}

/** Checked as the car leaves a junction box: it must leave on the arm the route planned. */
export const route: Rule = ({ world, car, front }, state) => {
  const leaving = state.inBox;
  if (!leaving) return null;
  const tile = world.map.tiles.find(
    (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === leaving,
  );
  // A route may cross the same box twice (out and back): judge the nearer crossing.
  const crossing = world.player.path.crossings
    .filter((c) => c.movement.crossId === leaving)
    .sort((a, b) => Math.abs(a.endM - front) - Math.abs(b.endM - front))[0];
  if (!tile || !crossing) return null;
  const centre = cellCentre(tile.at);
  const planned = turnTo(crossing.movement.from, crossing.movement.turn);
  return exitSide(car.x - centre.x, car.z - centre.z) === planned ? null : 'Буруу тийш эргэлээ.';
};
