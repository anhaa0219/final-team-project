// White paint as axis-aligned rectangles: lane lines (long dashes on the approach to a junction),
// edge lines, stop lines and zebra stripes.
import type { Dir, Tile } from '@/lib/simLevels/types';
import { mergedSigns } from './autoSigns';
import type { RoadMap, Rect } from './buildMap';
import {
  busStopZigzag,
  dashes,
  edgeLines,
  roadEdges,
  roadLines,
  strip,
  type MarkRect,
} from './roadLines';
import {
  axisOf,
  boxHalfOf,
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

export type { MarkRect } from './roadLines';
const EDGE_IN_M = 0.25;

export type TeethMark = { dir: Dir; x: number; z: number; heading: number };

const STOP_DEPTH = 0.4;
const STRIPE_WIDTH = 0.5;
const STRIPE_PITCH = 1;

/** Lane lines on a junction arm, from `from` to `to` along its axis: solid up to the junction.
 *  `arm` is the road tile the arm leads to: a one-way road has no centre line. */
function laneLines(
  axis: 'ns' | 'ew',
  centre: { x: number; z: number },
  lanes: number,
  from: number,
  to: number,
  arm: Tile | undefined,
) {
  if (arm?.kind === 'road' && arm.oneWay) {
    const offsets = Array.from({ length: 2 * lanes - 1 }, (_, k) => (lanes - 1 - k) * LANE_WIDTH);
    return offsets.flatMap((offset) => dashes(axis, centre, offset, from, to, null));
  }
  if (lanes === 1) return [strip(axis, centre, 0, from, to)];
  if (lanes === 1.5)
    return [-1, 1].map((side) => strip(axis, centre, (side * LANE_WIDTH) / 2, from, to));
  return [-1, 1].flatMap((side) => [
    strip(axis, centre, side * 0.15, from, to), // double solid centre line
    ...Array.from({ length: lanes - 1 }, (_, i) =>
      dashes(axis, centre, side * (i + 1) * LANE_WIDTH, from, to, null),
    ).flat(),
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
    if (tile.kind === 'road' && tile.surface) continue; // unpaved: no paint
    if (tile.kind === 'road') {
      const hasZebra = map.crosswalks.some(
        (zebra) =>
          !zebra.crossId && !zebra.unmarked && zebra.x === centre.x && zebra.z === centre.z,
      );
      const skip: [number, number] | null = hasZebra
        ? [-CROSSWALK_DEPTH / 2 - 1, CROSSWALK_DEPTH / 2 + 1]
        : null;
      rects.push(...roadLines(map, tile, skip));
      rects.push(...roadEdges(tile, skip), ...busStopZigzag(tile));
      continue;
    }
    const half = boxHalfOf(tile);
    for (const dir of ['n', 'e', 's', 'w'] as Dir[]) {
      if (!map.byCell.has(cellKey(neighbour(tile.at, dir)))) continue;
      const [from, to] = armStretch(dir, half, tile.crosswalks ? CROSSWALK_DEPTH : 0);
      const arm = map.byCell.get(cellKey(neighbour(tile.at, dir)));
      rects.push(...laneLines(axisOf(dir), centre, lanes, from, to, arm));
      rects.push(...edgeLines(axisOf(dir), centre, lanes * LANE_WIDTH - EDGE_IN_M, from, to, null));
    }
  }
  for (const line of map.stopLines) {
    const width = line.width;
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
    if (zebra.footway || zebra.unmarked) continue; // a driveway pavement or an unpainted crossing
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
