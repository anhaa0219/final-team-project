// A chapter level as a Course: the world moves, then the player is judged, every physics step.
import type { SimLevel } from '@/lib/simLevels/types';
import type { Course } from './course';
import { pointAlong } from './map/route';
import { limitAt } from './map/surface';
import { judgeStep, START_RULES } from './judge';
import { parkingCourse, type ParkingState } from './parking/parkingCourse';
import { HALF_LENGTH } from './traffic/driver';
import { lightFor } from './traffic/lights';
import { createWorld, stepWorld, type World } from './traffic/world';

const START_ALONG_M = 4; // the car starts fully on the first tile

/** `parking`: only on parking levels, where the course is `parkingCourse`. */
export type LevelCourse = Course & { world: World; parking?: ParkingState };

export function levelCourse(level: SimLevel): LevelCourse {
  if (level.parking) return parkingCourse(level, level.parking);
  const world = createWorld(level);
  const start = pointAlong(world.player.path, START_ALONG_M);
  world.player.along = START_ALONG_M;
  let rules = { ...START_RULES, front: START_ALONG_M + HALF_LENGTH.player };
  return {
    world,
    start: { x: start.x, z: start.z, heading: start.heading },
    step: (car, cabin, _time, dt) => {
      stepWorld(world, { x: car.x, z: car.z, heading: car.heading, speed: car.vLong }, dt);
      const judged = judgeStep(world, car, cabin, rules, dt);
      rules = judged.state;
      return judged.verdict;
    },
    limitKmh: (x, z) => Math.min(limitAt(world.map, x, z), level.capKmh ?? Infinity),
    light: (time) => {
      const front = world.player.along + HALF_LENGTH.player;
      const next = world.player.path.crossings.find((c) => front < c.endM);
      const tile =
        next && world.map.tiles.find((t) => `x${t.at[0]},${t.at[1]}` === next.movement.crossId);
      if (!next || tile?.kind !== 'cross' || tile.control !== 'light') return 'green';
      return lightFor(level.light, next.movement.from, time);
    },
  };
}
