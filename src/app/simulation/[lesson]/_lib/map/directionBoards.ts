// "Урьдчилсан заах тэмдэг": a blue board one tile before every approach of a big junction (lights,
// main road, officer) with an arrow and an Ulaanbaatar place for each way out. Each way out of a
// junction keeps its name whichever approach the board stands on.
import type { Face } from '@/lib/questions/types';
import type { Cell, CrossTile, Dir, Turn } from '@/lib/simLevels/types';
import { isRailCrossing } from './autoSigns';
import type { RoadMap } from './buildMap';
import {
  cellCentre,
  cellKey,
  LANE_WIDTH,
  lanesOf,
  neighbour,
  offsetPoint,
  opposite,
  TILE,
  turnTo,
} from './geometry';
import { faceTowards } from './props';

export type BoardExit = { turn: Turn; to: Dir; name: string };
export type DirectionBoard = { x: number; z: number; face: Face; exits: BoardExit[] };

const PLACES = [
  'Сүхбаатарын талбай',
  'Зайсан',
  'Нисэх',
  'Яармаг',
  'Баянгол',
  'Чингэлтэй',
  'Төв шуудан',
  'Нарантуул',
  'Офицеруудын ордон',
  'Их тойруу',
  'Гандан',
  'Бөхийн өргөө',
];
const DIRS: Dir[] = ['n', 'e', 's', 'w'];
const TURNS: Turn[] = ['left', 'straight', 'right'];
const FROM_TILE_START_M = 11;
const BEYOND_KERB_M = 2.3;

function placeName(at: Cell, to: Dir): string {
  const base = (((at[0] * 7 + at[1] * 5) % PLACES.length) + PLACES.length) % PLACES.length;
  return PLACES[(base + DIRS.indexOf(to) * 3) % PLACES.length];
}

function isBig(tile: CrossTile): boolean {
  return (
    tile.control === 'light' ||
    tile.control === 'officer' ||
    (tile.control === 'main' && tile.mainAxis !== undefined)
  );
}

function plainRoadAt(map: RoadMap, cell: Cell) {
  const tile = map.byCell.get(cellKey(cell));
  return tile?.kind === 'road' && !tile.rail ? tile : null;
}

export function directionBoards(map: RoadMap): DirectionBoard[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'cross' || !isBig(tile) || isRailCrossing(map, tile)) return [];
    return DIRS.flatMap((dir) => {
      const before = plainRoadAt(map, neighbour(tile.at, opposite(dir)));
      if (!before) return [];
      const exits = TURNS.map((turn) => ({ turn, to: turnTo(dir, turn) }))
        .filter(({ to }) => plainRoadAt(map, neighbour(tile.at, to)))
        .map((exit) => ({ ...exit, name: placeName(tile.at, exit.to) }));
      const spot = offsetPoint(
        cellCentre(before.at),
        dir,
        -TILE / 2 + FROM_TILE_START_M,
        lanesOf(before) * LANE_WIDTH + BEYOND_KERB_M,
      );
      return [{ ...spot, face: faceTowards(dir), exits }];
    });
  });
}
