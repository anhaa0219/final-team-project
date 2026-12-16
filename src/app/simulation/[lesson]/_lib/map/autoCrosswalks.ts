// Extra zebras on long plain roads so the street looks like a city street. Nobody walks on them:
// they only add paint and signs, so the judge and the traffic behave exactly as before.
import type { Cell, SimLevel } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import { cellCentre, cellKey, neighbour, type Point } from './geometry';
import { pointAlong, routePath } from './route';

const FROM_LEVEL_ZEBRA_M = 80;
const BETWEEN_ADDED_M = 120; // at most one every three tiles
const FROM_BUSY_SPOT_M = 25;

/** Where the level means a road user to stop, park or change lane: no zebra there. */
function busySpots(level: SimLevel, map: RoadMap): Point[] {
  const player = routePath(map, level.player);
  const spots: Point[] = [];
  if (level.goal) spots.push(pointAlong(player, level.goal.atM));
  if (level.player.laneChange) spots.push(pointAlong(player, level.player.laneChange.afterM));
  for (const car of level.traffic ?? []) {
    const path = routePath(map, car.route);
    if (car.stopAtM !== undefined) spots.push(pointAlong(path, car.stopAtM));
    if (car.route.laneChange) spots.push(pointAlong(path, car.route.laneChange.afterM));
  }
  return spots;
}

/** A plain (no rail, no zebra) road tile whose both ends join plain road, not a junction or the edge. */
function isMidBlock(map: RoadMap, cell: Cell): boolean {
  const tile = map.byCell.get(cellKey(cell));
  if (tile?.kind !== 'road' || tile.rail || tile.crosswalk || tile.unmarkedCrossing) return false;
  const ends = tile.axis === 'ns' ? (['n', 's'] as const) : (['e', 'w'] as const);
  return ends.every((end) => map.byCell.get(cellKey(neighbour(cell, end)))?.kind === 'road');
}

export function autoCrosswalkCells(level: SimLevel, map: RoadMap): Cell[] {
  const busy = busySpots(level, map);
  const far = (point: Point, others: Point[], metres: number) =>
    others.every((other) => Math.hypot(other.x - point.x, other.z - point.z) >= metres);
  const candidates = map.tiles
    .map((tile) => tile.at)
    .filter((cell) => cellKey(cell) !== cellKey(level.player.at) && isMidBlock(map, cell))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const chosen: Cell[] = [];
  for (const cell of candidates) {
    const centre = cellCentre(cell);
    if (!far(centre, busy, FROM_BUSY_SPOT_M)) continue;
    if (!far(centre, map.crosswalks, FROM_LEVEL_ZEBRA_M)) continue;
    if (!far(centre, chosen.map(cellCentre), BETWEEN_ADDED_M)) continue;
    chosen.push(cell);
  }
  return chosen;
}
