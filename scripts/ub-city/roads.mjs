// Side streets: cut where they meet the avenue, and found as junctions (gaps in the pavement,
// zebra crossings and traffic lights in the scene).
import { densify } from './geo.mjs';

const ROAD = { left: -10.5, right: 7, median: -3.5 }; // the avenue in the scene (x, metres)
const MERGE = 30; // junctions closer than this are one junction
const CAR_ROADS = ['trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential'];

/**
 * A side street's polyline split into the pieces outside the avenue's asphalt (the avenue is
 * drawn separately), and inside the baked stretch of route.
 */
export function roadPieces(points, length) {
  const pieces = [];
  let piece = [];
  for (const point of points) {
    const outside = point.x > ROAD.right - 0.5 || point.x < ROAD.left + 0.5;
    if (outside && point.s >= -20 && point.s < length + 20) {
      piece.push(point);
      continue;
    }
    if (piece.length > 1) pieces.push(piece);
    piece = [];
  }
  if (piece.length > 1) pieces.push(piece);
  return pieces;
}

/** Where a side street meets the avenue, crossing it or ending at it (and from which side). */
function meetings(points) {
  const found = [];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const [da, db] = [a.x - ROAD.median, b.x - ROAD.median];
    if (Math.sign(da) !== Math.sign(db) && Math.abs(da) < 40 && Math.abs(db) < 40) {
      const t = da / (da - db);
      found.push({ s: a.s + (b.s - a.s) * t, side: 0 });
    }
  }
  for (const end of [points[0], points[points.length - 1]]) {
    const offset = end.x - ROAD.median;
    if (Math.abs(offset) < 24) found.push({ s: end.s, side: Math.sign(offset) || 1 });
  }
  return found;
}

/** Junctions along the avenue: `s` (m) and `side` (0 both, 1 right, -1 left), sorted. */
export function findJunctions(elements, frame, length, avenue) {
  const all = [];
  for (const { type, tags = {}, geometry } of elements) {
    if (type !== 'way' || !geometry || avenue.test(tags.name ?? '')) continue;
    if (!CAR_ROADS.includes((tags.highway ?? '').replace('_link', ''))) continue;
    const points = densify(geometry, 4).map(frame);
    if (points.every((p) => Math.abs(p.x - ROAD.median) < 20)) continue; // runs alongside
    all.push(...meetings(points).filter(({ s }) => s > 10 && s < length - 10));
  }
  all.sort((a, b) => a.s - b.s);
  const merged = [];
  for (const junction of all) {
    const last = merged[merged.length - 1];
    if (last && junction.s - last.s < MERGE) {
      if (last.side !== junction.side) last.side = 0;
      continue;
    }
    merged.push({ s: Math.round(junction.s), side: junction.side });
  }
  return merged;
}
