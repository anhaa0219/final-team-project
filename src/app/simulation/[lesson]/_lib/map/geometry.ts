// Grid, directions and lane offsets shared by the map, traffic and rules.
import type { Cell, Dir, Tile, Turn } from '@/lib/simLevels/types';
import { LANE_WIDTH } from '../scenarios';

export { LANE_WIDTH };
export const TILE = 40;
export const BOX_MARGIN = 1; // junction box reaches 1 m past the road edges (corner radius)
export const CROSSWALK_DEPTH = 4;
export const STOP_GAP = 1; // stop line sits 1 m before the box or the crosswalk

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

export function turnTo(dir: Dir, turn: Turn): Dir {
  const step = turn === 'right' ? 1 : turn === 'left' ? 3 : 0;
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

export function lanesOf(tile: Tile): number {
  return tile.lanes ?? 1;
}

/** Distance of lane `index` from the road axis, to the right of travel (lane 0 = rightmost). */
export function laneOffset(lanes: number, index: number): number {
  return (lanes - 0.5 - index) * LANE_WIDTH;
}

export function boxHalf(lanes: number): number {
  return lanes * LANE_WIDTH + BOX_MARGIN;
}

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
