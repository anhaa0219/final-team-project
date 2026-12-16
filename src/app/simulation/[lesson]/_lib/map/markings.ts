// White paint as axis-aligned rectangles: lane lines (long dashes on the approach to a junction),
// edge lines, stop lines and zebra stripes.
import type { Dir, RoadTile } from '@/lib/simLevels/types';
import { mergedSigns } from './autoSigns';
import type { RoadMap, Rect } from './buildMap';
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
const NORMAL = { dash: 3, gap: 6 };
const LONG = { dash: 6, gap: 2 }; // approach line: the last 20 m before a junction
const EDGE_IN_M = 0.25; // edge line centre, inside the asphalt edge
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
  { dash, gap } = NORMAL,
) {
  const out: MarkRect[] = [];
  for (let s = from; s + dash <= to; s += dash + gap) {
    if (skip && s + dash > skip[0] && s < skip[1]) continue;
    out.push(strip(axis, centre, offset, s, s + dash));
  }
  return out;
}

/** Lane boundaries counted from the centre line: 1 … lanes - 1. */
function boundaries(lanes: number): number[] {
  return Array.from({ length: lanes - 1 }, (_, i) => i + 1);
}

/** Solid edge lines just inside both asphalt edges, broken over a zebra. */
function edgeLines(
  axis: 'ns' | 'ew',
  centre: { x: number; z: number },
  lanes: number,
  from: number,
  to: number,
  skip: [number, number] | null,
) {
  const offset = lanes * LANE_WIDTH - EDGE_IN_M;
  const spans: [number, number][] = skip
    ? [
        [from, skip[0]],
        [skip[1], to],
      ]
    : [[from, to]];
  return [-1, 1].flatMap((side) => spans.map(([a, b]) => strip(axis, centre, side * offset, a, b)));
}

/** Lane lines of a plain road tile: a road user heading into a junction sees long dashes on the
 *  last half of the tile (on two-lane roads only their own lane line changes). */
function roadLines(map: RoadMap, tile: RoadTile, skip: [number, number] | null) {
  const centre = cellCentre(tile.at);
  const halves: [number, number][] = [
    [-TILE / 2, 0],
    [0, TILE / 2],
  ];
  const ends: Dir[] = tile.axis === 'ns' ? ['n', 's'] : ['w', 'e']; // towards -axis, towards +axis
  const intoJunction = (dir: Dir) =>
    map.byCell.get(cellKey(neighbour(tile.at, dir)))?.kind === 'cross';
  const line = (offset: number, readers: Dir[]) => {
    const longFrom = readers.filter(intoJunction).map((dir) => (dir === ends[0] ? -TILE / 2 : 0));
    if (longFrom.length === 0) return dashes(tile.axis, centre, offset, -TILE / 2, TILE / 2, skip);
    return halves.flatMap(([from, to]) =>
      dashes(tile.axis, centre, offset, from, to, skip, longFrom.includes(from) ? LONG : NORMAL),
    );
  };
  if (lanesOf(tile) === 1) {
    return tile.solidLine ? [strip(tile.axis, centre, 0, -TILE / 2, TILE / 2)] : line(0, ends);
  }
  return ends.flatMap((dir) => {
    const offsets = boundaries(lanesOf(tile)).map((k) => {
      const divider = offsetPoint(centre, dir, 0, k * LANE_WIDTH);
      return tile.axis === 'ns' ? divider.x - centre.x : divider.z - centre.z;
    });
    // one half of the double solid centre line, then this direction's lane lines
    return [
      strip(tile.axis, centre, Math.sign(offsets[0]) * 0.15, -TILE / 2, TILE / 2),
      ...offsets.flatMap((offset) => line(offset, [dir])),
    ];
  });
}

/** Lane lines on a junction arm, from `from` to `to` along its axis: solid up to the junction. */
function laneLines(
  axis: 'ns' | 'ew',
  centre: { x: number; z: number },
  lanes: number,
  from: number,
  to: number,
) {
  if (lanes === 1) return [strip(axis, centre, 0, from, to)];
  return [-1, 1].flatMap((side) => [
    strip(axis, centre, side * 0.15, from, to), // double solid centre line
    ...boundaries(lanes).flatMap((k) =>
      dashes(axis, centre, side * k * LANE_WIDTH, from, to, null),
    ),
  ]);
}

function armStretch(dir: Dir, half: number, zebra: number): [number, number] {
  // Metres along the arm's axis (x or z grows) from the box (plus zebra) to the cell edge.
  const sign = dir === 'e' || dir === 's' ? 1 : -1;
  const near = half + zebra;
  return sign > 0 ? [near, TILE / 2] : [-TILE / 2, -near];
}

/** A north–south edge line, opened where paving beside the road meets it (a car park's entrance). */
function openAt(mark: MarkRect, paving: Rect[]): MarkRect[] {
  const gap = paving.find(
    ({ minX, maxX }) => Math.min(Math.abs(mark.x - minX), Math.abs(mark.x - maxX)) <= EDGE_IN_M,
  );
  if (!gap || mark.kind !== 'line' || mark.sx > mark.sz) return [mark];
  const [from, to] = [mark.z - mark.sz / 2, mark.z + mark.sz / 2];
  const pieces: [number, number][] = [
    [from, Math.min(to, gap.minZ)],
    [Math.max(from, gap.maxZ), to],
  ];
  return pieces.filter(([a, b]) => b > a).map(([a, b]) => ({ ...mark, z: (a + b) / 2, sz: b - a }));
}

export function markingRects(map: RoadMap): MarkRect[] {
  const rects: MarkRect[] = [];
  for (const tile of map.tiles) {
    const centre = cellCentre(tile.at);
    const lanes = lanesOf(tile);
    if (tile.kind === 'road') {
      const hasZebra = map.crosswalks.some(
        (zebra) => !zebra.crossId && zebra.x === centre.x && zebra.z === centre.z,
      );
      const skip: [number, number] | null = hasZebra
        ? [-CROSSWALK_DEPTH / 2 - 1, CROSSWALK_DEPTH / 2 + 1]
        : null;
      rects.push(...roadLines(map, tile, skip));
      rects.push(...edgeLines(tile.axis, centre, lanes, -TILE / 2, TILE / 2, skip));
      continue;
    }
    const half = boxHalf(lanes);
    for (const dir of ['n', 'e', 's', 'w'] as Dir[]) {
      if (!map.byCell.has(cellKey(neighbour(tile.at, dir)))) continue;
      const [from, to] = armStretch(dir, half, tile.crosswalks ? CROSSWALK_DEPTH : 0);
      rects.push(...laneLines(axisOf(dir), centre, lanes, from, to));
      rects.push(...edgeLines(axisOf(dir), centre, lanes, from, to, null));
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
  const paving = map.parking?.asphalt ?? [];
  return rects.flatMap((rect) => openAt(rect, paving));
}

const TOOTH_M = 0.6;

/** Give-way "shark teeth" (MNS 4759 1.13) across the lanes just before the stop line of every
 *  approach whose junction shows a giveWay sign to that traffic. */
export function yieldTeeth(map: RoadMap): TeethMark[] {
  return map.stopLines.flatMap((line) => {
    const cross = map.tiles.find(
      (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === line.crossId,
    );
    const signs = cross ? (mergedSigns(map).get(cellKey(cross.at)) ?? []) : [];
    const isGiveWay = signs.some((sign) => sign.type === 'giveWay' && sign.dir === line.dir);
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
