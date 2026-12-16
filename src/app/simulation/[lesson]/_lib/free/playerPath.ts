// The player has no planned route here, but the other drivers give way by looking at one. So it is
// guessed afresh whenever the car changes street, lane or signal: along this lane, then the
// signalled way at the next junction.
import type { Cell, Dir, Turn } from '@/lib/simLevels/types';
import type { Cabin } from '../cabin';
import { crossIdOf, type RoadMap } from '../map/buildMap';
import {
  axisOf,
  cellAt,
  cellCentre,
  cellKey,
  DIR_HEADING,
  neighbour,
  opposite,
} from '../map/geometry';
import { laneAt } from '../map/surface';
import { createAgent } from '../traffic/driver';
import type { World } from '../traffic/world';
import type { VehicleState } from '../vehicle';

const MAX_BLOCK = 12; // tiles to look ahead for the next junction

/** The turn at the next junction: the signalled one if there is such a street, else any. */
function nextTurn(map: RoadMap, from: Cell, dir: Dir, signal: Cabin['signal']): Turn {
  let cell = from;
  for (let i = 0; i < MAX_BLOCK; i++) {
    const tile = map.byCell.get(cellKey(cell));
    if (tile?.kind === 'cross') {
      const crossId = crossIdOf(tile);
      const wishes: Turn[] = [signal ?? 'straight', 'straight', 'right', 'left'];
      const isOpen = (turn: Turn) =>
        map.connectors.some((c) => c.crossId === crossId && c.from === dir && c.turn === turn);
      return wishes.find(isOpen) ?? 'straight';
    }
    cell = neighbour(cell, dir);
  }
  return 'straight';
}

/** Where a path for this car starts, or null in a junction box or off the road (keep the old one). */
function pathStart(map: RoadMap, car: VehicleState): { at: Cell; dir: Dir; lane: number } | null {
  const spot = laneAt(map, car.x, car.z);
  if (!spot) return null;
  const isAlong = Math.cos(car.heading - DIR_HEADING[spot.dir]) >= 0;
  const dir = isAlong ? spot.dir : opposite(spot.dir);
  const lane = isAlong ? spot.index : 0;
  const cell = cellAt(car.x, car.z);
  if (map.byCell.get(cellKey(cell))?.kind !== 'cross') return { at: cell, dir, lane };
  const centre = cellCentre(cell);
  const ahead = axisOf(dir) === 'ns' ? centre.z - car.z : car.x - centre.x;
  const isLeaving = ahead * (dir === 'n' || dir === 'e' ? 1 : -1) > 0;
  const next = neighbour(cell, dir);
  return { at: isLeaving && map.byCell.has(cellKey(next)) ? next : cell, dir, lane };
}

export function trackPlayerPath(world: World): (car: VehicleState, cabin: Cabin) => void {
  let lastKey = '';
  return (car, cabin) => {
    const start = pathStart(world.map, car);
    if (!start) return;
    const key = `${cellKey(start.at)}|${start.dir}|${start.lane}|${cabin.signal}`;
    if (key === lastKey) return;
    lastKey = key;
    const turns = [nextTurn(world.map, start.at, start.dir, cabin.signal)];
    const { player } = world;
    const fresh = createAgent(world.map, {
      id: player.id,
      kind: player.kind,
      route: { ...start, turns },
      style: player.style,
    });
    [player.route, player.path, player.crosswalks] = [fresh.route, fresh.path, fresh.crosswalks];
    player.along = 0; // the world finds the car on the new path in the same step
  };
}
