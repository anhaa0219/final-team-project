// Wide plates the sign catalogue has no picture for, read from the road layout:
// - "Эгнээнээс явах хөдөлгөөний чиг" (5.10.а) before every junction approach of 2+ lanes, showing
//   the same turns as the arrows painted on each lane (and checked by the laneForTurn rule);
// - "Объектын нэр" (5.35) with the river's name where traffic first drives onto a bridge.
import type { Face } from '@/lib/questions/types';
import type { Cell, Dir, Turn } from '@/lib/simLevels/types';
import { laneTurns } from './arrows';
import { isRailCrossing } from './autoSigns';
import type { RoadMap } from './buildMap';
import {
  cellCentre,
  cellKey,
  lanesOf,
  neighbour,
  offsetPoint,
  opposite,
  roadEdge,
  TILE,
} from './geometry';
import { carries } from './junction';
import { faceTowards } from './props';

export type LaneBoard = { x: number; z: number; face: Face; dir: Dir; lanes: Turn[][] }; // left → right
export type NamePlate = { x: number; z: number; face: Face; dir: Dir; name: string };

export const RIVERS = ['Туул гол', 'Сэлбэ гол', 'Дунд гол', 'Улиастай гол'];

const DIRS: Dir[] = ['n', 'e', 's', 'w'];
const LANE_BOARD_FROM_START_M = 27; // on the tile before the junction, after the direction board
const LANE_BOARD_BEYOND_KERB_M = 2.3;
const PLATE_FROM_START_M = 9; // behind the signs that stand at the start of the tile
const PLATE_BEYOND_KERB_M = 1.3;

function plainRoadAt(map: RoadMap, cell: Cell) {
  const tile = map.byCell.get(cellKey(cell));
  return tile?.kind === 'road' && !tile.rail ? tile : null;
}

export function laneBoards(map: RoadMap): LaneBoard[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'cross' || lanesOf(tile) < 2 || isRailCrossing(map, tile)) return [];
    return DIRS.flatMap((dir) => {
      const before = plainRoadAt(map, neighbour(tile.at, opposite(dir)));
      if (!before || !carries(before, dir) || tile.middle) return [];
      const spot = offsetPoint(
        cellCentre(before.at),
        dir,
        -TILE / 2 + LANE_BOARD_FROM_START_M,
        roadEdge(before) + LANE_BOARD_BEYOND_KERB_M,
      );
      const lanes = laneTurns(map, tile, dir).reverse();
      return [{ ...spot, face: faceTowards(dir), dir, lanes }];
    });
  });
}

/** One river per map, picked from its first bridge tile so every plate agrees. */
function riverOf(bridges: Cell[]): string {
  const [col, row] = [...bridges].sort((a, b) => a[0] - b[0] || a[1] - b[1])[0];
  const index = (((col * 7 + row * 5) % RIVERS.length) + RIVERS.length) % RIVERS.length;
  return RIVERS[index];
}

export function namePlates(map: RoadMap): NamePlate[] {
  const isBridge = (cell: Cell) => {
    const tile = map.byCell.get(cellKey(cell));
    return tile?.kind === 'road' && tile.feature === 'bridge';
  };
  const bridges = map.tiles.filter((tile) => isBridge(tile.at)).map((tile) => tile.at);
  if (bridges.length === 0) return [];
  const name = riverOf(bridges);
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'road' || tile.feature !== 'bridge') return [];
    const dirs: Dir[] = tile.axis === 'ns' ? ['n', 's'] : ['e', 'w'];
    return dirs
      .filter((dir) => !isBridge(neighbour(tile.at, opposite(dir))))
      .map((dir) => ({
        ...offsetPoint(
          cellCentre(tile.at),
          dir,
          -TILE / 2 + PLATE_FROM_START_M,
          roadEdge(tile) + PLATE_BEYOND_KERB_M,
        ),
        face: faceTowards(dir),
        dir,
        name,
      }));
  });
}
