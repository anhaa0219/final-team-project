// Grid, directions and lane offsets shared by the map, traffic and rules.
import type { Cell, Dir, RouteTurn, Tile, Turn } from '@/lib/simLevels/types';
import { LANE_WIDTH } from '../scenarios';

export { LANE_WIDTH };
export const TILE = 40;
export const BOX_MARGIN = 1; // junction box reaches 1 m past the road edges (corner radius)
export const CROSSWALK_DEPTH = 4;
export const STOP_GAP = 1; // stop line sits 1 m before the box or the crosswalk
export const SIDE_STRIP_M = LANE_WIDTH; // shoulder / parking / cycle lane beyond the edge line

export type Point = { x: number; z: number };

const CLOCKWISE: Dir[] = ['n', 'e', 's', 'w'];

export const DIR_HEADING: Record<Dir, number> = {
  n: 0,
  e: Math.PI / 2,
  s: Math.PI,
  w: -Math.PI / 2,
};
export const DIR_VECTOR: Record<Dir, Point> = {
  n: { x: 0, z: -1 },
  e: { x: 1, z: 0 },
  s: { x: 0, z: 1 },
  w: { x: -1, z: 0 },
};

export function turnTo(dir: Dir, turn: RouteTurn): Dir {
  const step = turn === 'right' ? 1 : turn === 'left' ? 3 : turn === 'uturn' ? 2 : 0;
  return CLOCKWISE[(CLOCKWISE.indexOf(dir) + step) % 4];
}

export function opposite(dir: Dir): Dir {
  return CLOCKWISE[(CLOCKWISE.indexOf(dir) + 2) % 4];
}

/** The turn that takes a road user travelling `from` onto `to`, or null for a U-turn. */
export function turnBetween(from: Dir, to: Dir): Turn | null {
  if (to === from) return 'straight';
  if (to === turnTo(from, 'right')) return 'right';
  if (to === turnTo(from, 'left')) return 'left';
  return null;
}

export function axisOf(dir: Dir): 'ns' | 'ew' {
  return dir === 'n' || dir === 's' ? 'ns' : 'ew';
}

export function rightOf(dir: Dir): Point {
  return DIR_VECTOR[turnTo(dir, 'right')];
}

export function cellCentre([col, row]: Cell): Point {
  return { x: col * TILE, z: -row * TILE };
}

export function neighbour([col, row]: Cell, dir: Dir): Cell {
  const { x, z } = DIR_VECTOR[dir];
  return [col + x, row - z];
}

export function cellAt(x: number, z: number): Cell {
  return [Math.round(x / TILE), Math.round(-z / TILE)];
}

export function cellKey(cell: Cell): string {
  return `${cell[0]},${cell[1]}`;
}

/** Half the carriageway in lanes: 1.5 for a three-lane road with a shared middle lane. */
export function lanesOf(tile: Tile): number {
  return tile.middle ? 1.5 : (tile.lanes ?? 1);
}

/** How many lanes one travel direction has (index 0 = rightmost): a one-way road has them all. */
export function laneCount(tile: Tile): number {
  if (tile.kind === 'road' && tile.oneWay) return 2 * lanesOf(tile);
  return Math.ceil(lanesOf(tile));
}

/** The leftmost lane a road user travelling `dir` may use on `tile`. */
export function leftLane(tile: Tile): number {
  return laneCount(tile) - 1;
}

/** The lane arrows' way of naming a turn: turning back is done from the left-turn lane. */
export function arrowTurn(turn: RouteTurn): Turn {
  return turn === 'uturn' ? 'left' : turn;
}

/** Distance of lane `index` from the road axis, to the right of travel (lane 0 = rightmost; on a
 *  one-way road the indices past `lanes` lie left of the axis; -1 is the side strip). */
export function laneOffset(lanes: number, index: number): number {
  return (lanes - 0.5 - index) * LANE_WIDTH;
}

export function boxHalf(lanes: number): number {
  return lanes * LANE_WIDTH + BOX_MARGIN;
}

const ROUND_EXTRA_M = 7; // a roundabout's box is wider: the ring runs round a central island

/** Half the junction box of `tile`: the road width plus the corner, more for a roundabout. */
export function boxHalfOf(tile: Tile): number {
  const half = boxHalf(lanesOf(tile));
  return tile.kind === 'cross' && tile.round ? half + ROUND_EXTRA_M : half;
}

/** Distance from the road axis to the outer edge of `tile`'s asphalt (side strip included). */
export function roadEdge(tile: Tile): number {
  const strip = tile.kind === 'road' && tile.side ? SIDE_STRIP_M : 0;
  return lanesOf(tile) * LANE_WIDTH + strip;
}

/** Radius of a roundabout's central island; its ring lanes run just outside it. */
export const ISLAND_M = 5;

/** `origin` moved `ahead` metres along `dir` and `right` metres to its right. */
export function offsetPoint(origin: Point, dir: Dir, ahead: number, right: number): Point {
  const forward = DIR_VECTOR[dir];
  const side = rightOf(dir);
  return {
    x: origin.x + forward.x * ahead + side.x * right,
    z: origin.z + forward.z * ahead + side.z * right,
  };
}

/** The compass direction closest to a heading. */
export function nearestDir(heading: number): Dir {
  const gap = (dir: Dir) =>
    Math.abs(
      Math.atan2(Math.sin(heading - DIR_HEADING[dir]), Math.cos(heading - DIR_HEADING[dir])),
    );
  return (['n', 'e', 's', 'w'] as Dir[]).reduce((best, dir) => (gap(dir) < gap(best) ? dir : best));
}
