// White paint as axis-aligned rectangles: lane lines, stop lines and zebra stripes.
import type { Dir } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import {
  axisOf,
  boxHalf,
  cellCentre,
  cellKey,
  CROSSWALK_DEPTH,
  DIR_HEADING,
  LANE_WIDTH,
  lanesOf,
  neighbour,
  offsetPoint,
  TILE,
} from './geometry';

export type TeethMark = { dir: Dir; x: number; z: number; heading: number };

export type MarkRect = {
  kind: 'line' | 'stop' | 'zebra';
  x: number;
  z: number;
  sx: number;
  sz: number;
};

const LINE_WIDTH = 0.15;
const DASH_M = 3;
const DASH_GAP_M = 6;
const STOP_DEPTH = 0.4;
const STRIPE_WIDTH = 0.5;
const STRIPE_PITCH = 1;

/** A line along `axis` from `from` to `to` (metres along the axis), `offset` across it. */
function strip(
  axis: 'ns' | 'ew',
  centre: { x: number; z: number },
  offset: number,
  from: number,
  to: number,
): MarkRect {
  const mid = (from + to) / 2;
  const length = to - from;
  return axis === 'ns'
    ? { kind: 'line', x: centre.x + offset, z: centre.z + mid, sx: LINE_WIDTH, sz: length }
    : { kind: 'line', x: centre.x + mid, z: centre.z + offset, sx: length, sz: LINE_WIDTH };
}

function dashes(
  axis: 'ns' | 'ew',
  centre: { x: number; z: number },
  offset: number,
  from: number,
  to: number,
  skip: [number, number] | null,
) {
  const out: MarkRect[] = [];
  for (let s = from; s + DASH_M <= to; s += DASH_M + DASH_GAP_M) {
    if (skip && s + DASH_M > skip[0] && s < skip[1]) continue;
    out.push(strip(axis, centre, offset, s, s + DASH_M));
  }
  return out;
}

/** Lane lines along one stretch of road (both directions), from `from` to `to` along its axis. */
function laneLines(
  axis: 'ns' | 'ew',
  centre: { x: number; z: number },
  lanes: number,
  from: number,
  to: number,
  skip: [number, number] | null,
  solid: boolean,
) {
  const out: MarkRect[] = [];
  if (lanes === 1) {
    out.push(
      ...(solid ? [strip(axis, centre, 0, from, to)] : dashes(axis, centre, 0, from, to, skip)),
    );
    return out;
  }
  for (const side of [-1, 1]) {
    out.push(strip(axis, centre, side * 0.15, from, to)); // double solid centre line
    out.push(...dashes(axis, centre, side * LANE_WIDTH, from, to, skip));
  }
  return out;
}

function armStretch(dir: Dir, half: number, zebra: number): [number, number] {
  // Metres along the arm's axis (x or z grows) from the box (plus zebra) to the cell edge.
  const sign = dir === 'e' || dir === 's' ? 1 : -1;
  const near = half + zebra;
  return sign > 0 ? [near, TILE / 2] : [-TILE / 2, -near];
}

export function markingRects(map: RoadMap): MarkRect[] {
  const rects: MarkRect[] = [];
  for (const tile of map.tiles) {
    const centre = cellCentre(tile.at);
    const lanes = lanesOf(tile);
    if (tile.kind === 'road') {
      const skip: [number, number] | null = tile.crosswalk
        ? [-CROSSWALK_DEPTH / 2 - 1, CROSSWALK_DEPTH / 2 + 1]
        : null;
      rects.push(...laneLines(tile.axis, centre, lanes, -TILE / 2, TILE / 2, skip, false));
      continue;
    }
    const half = boxHalf(lanes);
    for (const dir of ['n', 'e', 's', 'w'] as Dir[]) {
      if (!map.byCell.has(cellKey(neighbour(tile.at, dir)))) continue;
      const [from, to] = armStretch(dir, half, tile.crosswalks ? CROSSWALK_DEPTH : 0);
      rects.push(...laneLines(axisOf(dir), centre, lanes, from, to, null, true));
    }
  }
  for (const line of map.stopLines) {
    const lanes = lanesOf(
      map.byCell.get(cellKey([Math.round(line.x / TILE), Math.round(-line.z / TILE)]))!,
    );
    const width = lanes * LANE_WIDTH;
    const isNs = axisOf(line.dir) === 'ns';
    rects.push({
      kind: 'stop',
      x: line.x,
      z: line.z,
      sx: isNs ? width : STOP_DEPTH,
      sz: isNs ? STOP_DEPTH : width,
    });
  }
  for (const zebra of map.crosswalks) {
    const count = Math.floor((zebra.halfLength * 2) / STRIPE_PITCH);
    for (let i = 0; i < count; i++) {
      const along = -zebra.halfLength + STRIPE_PITCH / 2 + i * STRIPE_PITCH;
      rects.push(
        zebra.axis === 'ew'
          ? { kind: 'zebra', x: zebra.x + along, z: zebra.z, sx: STRIPE_WIDTH, sz: zebra.depth }
          : { kind: 'zebra', x: zebra.x, z: zebra.z + along, sx: zebra.depth, sz: STRIPE_WIDTH },
      );
    }
  }
  return rects;
}

const TOOTH_M = 0.6;

/** Give-way "shark teeth" (MNS 4759 1.13) across the lanes just before the stop line of every
 *  approach whose junction shows a giveWay sign to that traffic. */
export function yieldTeeth(map: RoadMap): TeethMark[] {
  return map.stopLines.flatMap((line) => {
    const cross = map.tiles.find(
      (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === line.crossId,
    );
    const isGiveWay = cross?.signs?.some(
      (sign) => sign.type === 'giveWay' && sign.dir === line.dir,
    );
    if (!cross || !isGiveWay) return [];
    const width = lanesOf(cross) * LANE_WIDTH;
    const count = Math.floor(width / (TOOTH_M * 1.5));
    return Array.from({ length: count }, (_, i) => {
      const across = -width / 2 + (i + 0.5) * (width / count);
      return {
        dir: line.dir,
        heading: DIR_HEADING[line.dir],
        ...offsetPoint(line, line.dir, -1, across),
      };
    });
  });
}
