// Lane arrows painted before every junction approach: which way each lane may go (MNS 4759 1.18),
// matching the laneForTurn rule — left from the leftmost lane, right from lane 0.
import type { Turn } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import {
  DIR_HEADING,
  LANE_WIDTH,
  cellKey,
  lanesOf,
  laneOffset,
  neighbour,
  offsetPoint,
  turnTo,
  cellAt,
} from './geometry';

export type LaneArrow = { x: number; z: number; heading: number; turns: Turn[] };

const BEFORE_STOP_M = 12;
const ORDER: Turn[] = ['left', 'straight', 'right'];

export function laneArrows(map: RoadMap): LaneArrow[] {
  return map.stopLines.flatMap((line) => {
    const cross = map.tiles.find(
      (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === line.crossId,
    );
    if (!cross) return [];
    const lanes = lanesOf(cross);
    const open = ORDER.filter((turn) =>
      map.byCell.has(cellKey(neighbour(cross.at, turnTo(line.dir, turn)))),
    );
    const before = offsetPoint(line, line.dir, -BEFORE_STOP_M, 0);
    if (!map.byCell.has(cellKey(cellAt(before.x, before.z)))) return [];
    return Array.from({ length: lanes }, (_, index) => {
      const lanePoint = offsetPoint(
        before,
        line.dir,
        0,
        laneOffset(lanes, index) - (lanes * LANE_WIDTH) / 2,
      );
      const allowed: Turn[] =
        lanes === 1
          ? ORDER
          : index === 0
            ? ['straight', 'right']
            : index === lanes - 1
              ? ['left', 'straight']
              : ['straight'];
      return {
        ...lanePoint,
        heading: DIR_HEADING[line.dir],
        turns: allowed.filter((turn) => open.includes(turn)),
      };
    });
  });
}
