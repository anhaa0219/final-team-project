// "Эгц өгсүүр" (1.14) and "Эгц уруу" (1.13) where a steep hill starts for each traffic stream. A
// road tile with `slope` climbs for traffic going that way and drops for the other one; the top of
// the hill (limited view both ways) is where a climb ends.
import type { Dir, RoadTile } from '@/lib/simLevels/types';
import { roadDirs, type PlacedSign, type RoadMap } from './buildMap';
import { cellKey, neighbour, opposite } from './geometry';

/** Does `tile` climb (+1), drop (-1) or run level (0) for traffic going `dir`? */
export function gradeFor(tile: RoadTile | undefined, dir: Dir): number {
  if (!tile?.slope) return 0;
  if (tile.slope === dir) return 1;
  return tile.slope === opposite(dir) ? -1 : 0;
}

/** Signs at the first tile of every climb and every descent, for each way the road carries. */
export function hillSigns(map: RoadMap): PlacedSign[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'road' || !tile.slope) return [];
    return roadDirs(tile).flatMap((dir) => {
      const grade = gradeFor(tile, dir);
      const before = map.byCell.get(cellKey(neighbour(tile.at, opposite(dir))));
      const previous = before?.kind === 'road' ? gradeFor(before, dir) : 0;
      if (grade === 0 || grade === previous) return [];
      const type = grade > 0 ? ('steepUp' as const) : ('steepDown' as const);
      return [{ cell: tile.at, sign: { type, dir } }];
    });
  });
}
