// "Чиглэлийн тээврийн хэрэгслийн буудал" (5.21) where a level's bus stands at the kerb: a bus with a
// stop in the right-hand lane of a plain road, not queued before a junction. Left out when the player
// must stop within 20 m of it (stopping that close to a bus stop is forbidden).
import type { Dir, SimLevel } from '@/lib/simLevels/types';
import type { PlacedSign, RoadMap } from './buildMap';
import { cellAt, cellKey, nearestDir, neighbour } from './geometry';
import { pointAlong, routePath } from './route';

const GOAL_CLEAR_M = 20;

function hasHandStop(map: RoadMap, dir: Dir): boolean {
  return map.tiles.some((tile) =>
    (tile.signs ?? []).some((sign) => sign.type === 'busStop' && sign.dir === dir),
  );
}

export function busStopSigns(level: SimLevel, map: RoadMap): PlacedSign[] {
  const goal = level.goal ? pointAlong(routePath(map, level.player), level.goal.atM) : null;
  return (level.traffic ?? []).flatMap((car): PlacedSign[] => {
    if (car.kind !== 'bus' || car.stopAtM === undefined || (car.route.lane ?? 0) !== 0) return [];
    const front = pointAlong(routePath(map, car.route), car.stopAtM);
    const cell = cellAt(front.x, front.z);
    const tile = map.byCell.get(cellKey(cell));
    if (tile?.kind !== 'road' || tile.rail || tile.feature) return [];
    const dir = nearestDir(front.heading);
    if (map.byCell.get(cellKey(neighbour(cell, dir)))?.kind === 'cross') return [];
    if (goal && Math.hypot(goal.x - front.x, goal.z - front.z) < GOAL_CLEAR_M) return [];
    if (hasHandStop(map, dir)) return [];
    return [{ cell, sign: { type: 'busStop', dir } }];
  });
}
