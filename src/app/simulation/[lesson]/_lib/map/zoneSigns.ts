// "Орон сууцны хороолол" (5.23) where traffic drives into a yard street and "Хорооллын төгсгөл"
// (5.24) where it drives out. The yard's rules (20 km/h, no passing, walkers first) hold from one
// to the other, junctions included: a junction whose every arm is a yard street is part of the yard.
import type { Cell, Dir } from '@/lib/simLevels/types';
import type { PlacedSign, RoadMap } from './buildMap';
import { cellKey, neighbour, opposite } from './geometry';

const ARMS: Dir[] = ['n', 'e', 's', 'w'];

function inYard(map: RoadMap, cell: Cell): boolean {
  const tile = map.byCell.get(cellKey(cell));
  if (tile?.kind === 'road') return tile.living === true;
  if (tile?.kind !== 'cross') return false;
  const arms = ARMS.flatMap((dir) => {
    const arm = map.byCell.get(cellKey(neighbour(cell, dir)));
    return arm?.kind === 'road' ? [arm] : [];
  });
  return arms.length > 0 && arms.every((arm) => arm.living === true);
}

/** 5.24 before the junction (or at the start of the street) the yard leads out to. */
export function livingZoneSigns(map: RoadMap): PlacedSign[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'road' || !tile.living) return [];
    const dirs: Dir[] = tile.axis === 'ns' ? ['n', 's'] : ['e', 'w'];
    return dirs.flatMap((dir) => {
      const signs: PlacedSign[] = [];
      if (!inYard(map, neighbour(tile.at, opposite(dir)))) {
        signs.push({ cell: tile.at, sign: { type: 'living', dir } });
      }
      const next = neighbour(tile.at, dir);
      if (map.byCell.has(cellKey(next)) && !inYard(map, next)) {
        signs.push({ cell: next, sign: { type: 'endLiving', dir } });
      }
      return signs;
    });
  });
}
