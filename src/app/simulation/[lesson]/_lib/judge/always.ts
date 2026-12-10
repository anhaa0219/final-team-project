// Rules checked on every level: crashes, leaving the road, speed, the oncoming lane, the route.
import { cellCentre, opposite, turnTo } from '../map/geometry';
import { onAsphalt, limitAt } from '../map/surface';
import { speedKmh } from '../vehicle';
import { bodyOf, overlaps, PLAYER_BODY, WALKER_BODY } from './bodies';
import type { Rule } from './context';
import type { Dir } from '@/lib/simLevels/types';

const SPEED_TOLERANCE_KMH = 3;
const OVER_SPEED_GRACE_S = 1;
const WRONG_WAY_GRACE_S = 0.5;
const OFF_ROAD_MARGIN_M = 0.5;

export const timeout: Rule = ({ world, level }) => {
  const limit = level.timeLimitS ?? Math.round(world.player.path.length / 5) + 30;
  return world.time > limit ? 'Хугацаа дууслаа.' : null;
};

export const collision: Rule = ({ world, car }) => {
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

export const speeding: Rule = ({ world, car, dt }, state) => {
  const limit = limitAt(world.map, car.x, car.z);
  state.overSpeedS = speedKmh(car) > limit + SPEED_TOLERANCE_KMH ? state.overSpeedS + dt : 0;
  return state.overSpeedS > OVER_SPEED_GRACE_S ? `Хурд хэтрүүллээ: ${limit} км/ц.` : null;
};

export const keepRight: Rule = ({ lane, routeDir, dt }, state) => {
  const isWrongWay = lane !== null && lane.dir === opposite(routeDir);
  state.wrongWayS = isWrongWay ? state.wrongWayS + dt : 0;
  return state.wrongWayS > WRONG_WAY_GRACE_S ? 'Эсрэг урсгалын эгнээнд орлоо.' : null;
};

function exitSide(dx: number, dz: number): Dir {
  if (Math.abs(dx) > Math.abs(dz)) return dx > 0 ? 'e' : 'w';
  return dz > 0 ? 's' : 'n';
}

/** Checked as the car leaves a junction box: it must leave on the arm the route planned. */
export const route: Rule = ({ world, car }, state) => {
  const leaving = state.inBox;
  if (!leaving) return null;
  const tile = world.map.tiles.find(
    (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === leaving,
  );
  const crossing = world.player.path.crossings.find((c) => c.movement.crossId === leaving);
  if (!tile || !crossing) return null;
  const centre = cellCentre(tile.at);
  const planned = turnTo(crossing.movement.from, crossing.movement.turn);
  return exitSide(car.x - centre.x, car.z - centre.z) === planned ? null : 'Буруу тийш эргэлээ.';
};
