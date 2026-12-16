// Paint along a plain road tile: the centre line (dashed, solid, mixed or a hatched island), the
// lines between lanes, the line by a bus lane and the edge lines (inside a shoulder or bike lane).
import type { Dir, RoadTile } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import { cellCentre, cellKey, LANE_WIDTH, lanesOf, neighbour, offsetPoint, TILE } from './geometry';

export type MarkRect = {
  kind: 'line' | 'stop' | 'zebra';
  x: number;
  z: number;
  sx: number;
  sz: number;
};

type Centre = { x: number; z: number };
type Dashing = { dash: number; gap: number };

const LINE_WIDTH = 0.15;
const NORMAL: Dashing = { dash: 3, gap: 6 };
const LONG: Dashing = { dash: 6, gap: 2 }; // approach line: the last 20 m before a junction
const SHORT: Dashing = { dash: 1, gap: 1 }; // by a bus lane or a parking strip
const EDGE_IN_M = 0.25; // edge line centre, inside the asphalt edge
const ISLAND_HALF_M = 0.6;
const HATCH_PITCH_M = 2;

/** A line along `axis` from `from` to `to` (metres along the axis), `offset` across it. */
export function strip(
  axis: 'ns' | 'ew',
  centre: Centre,
  offset: number,
  from: number,
  to: number,
  width = LINE_WIDTH,
): MarkRect {
  const mid = (from + to) / 2;
  const length = to - from;
  return axis === 'ns'
    ? { kind: 'line', x: centre.x + offset, z: centre.z + mid, sx: width, sz: length }
    : { kind: 'line', x: centre.x + mid, z: centre.z + offset, sx: length, sz: width };
}

export function dashes(
  axis: 'ns' | 'ew',
  centre: Centre,
  offset: number,
  from: number,
  to: number,
  skip: [number, number] | null,
  { dash, gap }: Dashing = NORMAL,
) {
  const out: MarkRect[] = [];
  for (let s = from; s + dash <= to; s += dash + gap) {
    if (skip && s + dash > skip[0] && s < skip[1]) continue;
    out.push(strip(axis, centre, offset, s, s + dash));
  }
  return out;
}

function spans(from: number, to: number, skip: [number, number] | null): [number, number][] {
  return skip
    ? [
        [from, skip[0]],
        [skip[1], to],
      ]
    : [[from, to]];
}

/** Solid edge lines on both sides `offset` from the axis, broken over a zebra. */
export function edgeLines(
  axis: 'ns' | 'ew',
  centre: Centre,
  offset: number,
  from: number,
  to: number,
  skip: [number, number] | null,
) {
  return [-1, 1].flatMap((side) =>
    spans(from, to, skip).map(([a, b]) => strip(axis, centre, side * offset, a, b)),
  );
}

/** Offset across the tile's axis (x for 'ns', z for 'ew') of a point `right` m right of `dir`. */
function across(tile: RoadTile, dir: Dir, right: number): number {
  const centre = cellCentre(tile.at);
  const point = offsetPoint(centre, dir, 0, right);
  return tile.axis === 'ns' ? point.x - centre.x : point.z - centre.z;
}

function centreLine(tile: RoadTile, skip: [number, number] | null, plain: MarkRect[]) {
  const centre = cellCentre(tile.at);
  const solid = (offset: number) =>
    spans(-TILE / 2, TILE / 2, skip).map(([a, b]) => strip(tile.axis, centre, offset, a, b));
  if (tile.hatch) {
    const bars: MarkRect[] = [];
    for (let s = -TILE / 2 + 1; s < TILE / 2; s += HATCH_PITCH_M) {
      const width = ISLAND_HALF_M * 2;
      bars.push(
        tile.axis === 'ns'
          ? { kind: 'line', x: centre.x, z: centre.z + s, sx: width, sz: LINE_WIDTH * 2 }
          : { kind: 'line', x: centre.x + s, z: centre.z, sx: LINE_WIDTH * 2, sz: width },
      );
    }
    return [...solid(-ISLAND_HALF_M), ...solid(ISLAND_HALF_M), ...bars];
  }
  if (tile.mixedLine) {
    const dashedSide = across(tile, tile.mixedLine, 0.15);
    return [
      ...solid(-dashedSide),
      ...dashes(tile.axis, centre, dashedSide, -TILE / 2, TILE / 2, skip),
    ];
  }
  if (tile.solidLine || lanesOf(tile) >= 2) {
    return lanesOf(tile) >= 2 ? [...solid(0.15), ...solid(-0.15)] : solid(0);
  }
  return plain;
}

/** Lane lines of a plain road tile: a road user heading into a junction sees long dashes on the
 *  last half of the tile (on multi-lane roads only their own lane lines change). */
export function roadLines(map: RoadMap, tile: RoadTile, skip: [number, number] | null) {
  const centre = cellCentre(tile.at);
  const halves: [number, number][] = [
    [-TILE / 2, 0],
    [0, TILE / 2],
  ];
  const ends: Dir[] = tile.axis === 'ns' ? ['n', 's'] : ['w', 'e']; // towards -axis, towards +axis
  const intoJunction = (dir: Dir) =>
    map.byCell.get(cellKey(neighbour(tile.at, dir)))?.kind === 'cross';
  const line = (offset: number, readers: Dir[], style = NORMAL) => {
    if (tile.solidLanes) return edgeLines(tile.axis, centre, offset, -TILE / 2, TILE / 2, skip);
    const longFrom = readers.filter(intoJunction).map((dir) => (dir === ends[0] ? -TILE / 2 : 0));
    if (longFrom.length === 0)
      return dashes(tile.axis, centre, offset, -TILE / 2, TILE / 2, skip, style);
    return halves.flatMap(([from, to]) =>
      dashes(tile.axis, centre, offset, from, to, skip, longFrom.includes(from) ? LONG : style),
    );
  };
  const lanes = lanesOf(tile);
  if (tile.oneWay) {
    const dir = tile.oneWay;
    return Array.from({ length: 2 * lanes - 1 }, (_, k) =>
      line(across(tile, dir, (lanes - 1 - k) * LANE_WIDTH), [dir]),
    ).flat();
  }
  if (tile.middle) {
    return ends.flatMap((dir) => line(across(tile, dir, LANE_WIDTH / 2), [dir]));
  }
  const firstLines = centreLine(tile, skip, line(0, ends));
  if (lanes === 1) return firstLines;
  return [
    ...firstLines,
    ...ends.flatMap((dir) =>
      Array.from({ length: lanes - 1 }, (_, i) => {
        const offset = across(tile, dir, (lanes - 1 - i) * LANE_WIDTH);
        const isBusLine = tile.busLane !== undefined && i === lanes - 2;
        if (isBusLine && tile.busLane === 'solid') {
          return spans(-TILE / 2, TILE / 2, skip).map(([a, b]) =>
            strip(tile.axis, centre, offset, a, b, LINE_WIDTH * 2),
          );
        }
        return line(offset, [dir], isBusLine ? SHORT : NORMAL);
      }).flat(),
    ),
  ];
}

/** The edge lines of a plain road tile: at the asphalt edge, or between the lanes and a strip. */
export function roadEdges(tile: RoadTile, skip: [number, number] | null): MarkRect[] {
  const centre = cellCentre(tile.at);
  const offset = lanesOf(tile) * LANE_WIDTH - (tile.side ? 0 : EDGE_IN_M);
  if (tile.side === 'parking') {
    return [-1, 1].flatMap((side) =>
      dashes(tile.axis, centre, side * offset, -TILE / 2, TILE / 2, skip, SHORT),
    );
  }
  return edgeLines(tile.axis, centre, offset, -TILE / 2, TILE / 2, skip);
}

const ZIGZAG_STEP_M = 1.5;
const ZIGZAG_DEPTH_M = 0.9;

/** The bus stop's zigzag along the kerb of traffic going north (or east): short bars stepping in
 *  and out, the way the painted zigzag reads from the driver's seat. */
export function busStopZigzag(tile: RoadTile): MarkRect[] {
  if (!tile.busStop) return [];
  const centre = cellCentre(tile.at);
  const dir: Dir = tile.axis === 'ns' ? 'n' : 'e';
  const edge = lanesOf(tile) * LANE_WIDTH - EDGE_IN_M;
  const bars: MarkRect[] = [];
  for (let s = -TILE / 2 + 4, i = 0; s < TILE / 2 - 4; s += ZIGZAG_STEP_M, i++) {
    const inner = edge - (i % 2 === 0 ? ZIGZAG_DEPTH_M : 0);
    const offset = across(tile, dir, (edge + inner) / 2);
    const along = tile.axis === 'ns' ? -s : s; // north is -z
    bars.push(
      strip(
        tile.axis,
        centre,
        offset,
        along - ZIGZAG_STEP_M / 2,
        along + ZIGZAG_STEP_M / 2,
        ZIGZAG_DEPTH_M / 2,
      ),
    );
  }
  return bars;
}
