import { FRONT, ROAD, seeded, type Spot } from './cityPlan';
import { toLocal, type UbArea, type UbRoad } from './ubCity';

type Point = { x: number; z: number };

const SQUARE_METRES_PER_TREE = 240;
const MAX_PER_PARK = 60;
const MIN_PARK = 300; // m²; flower beds and verges stay lawn
const PATH_CLEARANCE = 1.4; // metres between a trunk and the edge of a path

function inside(ring: Point[], { x, z }: Point) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) hit = !hit;
  }
  return hit;
}

function areaOf(ring: Point[]) {
  let total = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    total += ring[j].x * ring[i].z - ring[i].x * ring[j].z;
  }
  return Math.abs(total) / 2;
}

function distanceToSegment(p: Point, a: Point, b: Point) {
  const [dx, dz] = [b.x - a.x, b.z - a.z];
  const t = Math.max(
    0,
    Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)),
  );
  return Math.hypot(p.x - (a.x + dx * t), p.z - (a.z + dz * t));
}

/**
 * OSM maps few of the city's trees, so parks get planted: random spots inside each lawn,
 * kept off its paths and away from the avenue, the same every time.
 */
export function plantParks(areas: UbArea[], roads: UbRoad[], start: number): Spot[] {
  const paths = roads.map((road) => ({ width: road.w, line: toLocal(road.p, start) }));
  const clearOfPaths = (p: Point) =>
    paths.every(({ width, line }) =>
      line.every(
        (a, i) => i === 0 || distanceToSegment(p, line[i - 1], a) > width / 2 + PATH_CLEARANCE,
      ),
    );
  const trees: Spot[] = [];
  for (const area of areas) {
    if (area.k !== 1) continue;
    const ring = toLocal(area.p, start);
    const holes = area.holes.map((hole) => toLocal(hole, start));
    const size = areaOf(ring);
    if (size < MIN_PARK) continue;
    const xs = ring.map((p) => p.x);
    const zs = ring.map((p) => p.z);
    const [minX, maxX, minZ, maxZ] = [
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...zs),
      Math.max(...zs),
    ];
    const random = seeded(Math.round(ring[0].x * 13 + ring[0].z * 7 + start));
    const wanted = Math.min(MAX_PER_PARK, Math.floor(size / SQUARE_METRES_PER_TREE));
    let planted = 0;
    for (let attempt = 0; attempt < wanted * 6 && planted < wanted; attempt++) {
      const p = { x: minX + random() * (maxX - minX), z: minZ + random() * (maxZ - minZ) };
      if (p.x > FRONT.left - 2 && p.x < FRONT.right + 2) continue; // not on the avenue
      if (!inside(ring, p) || holes.some((hole) => inside(hole, p)) || !clearOfPaths(p)) continue;
      trees.push({ ...p, side: p.x > ROAD.centre ? 1 : -1 });
      planted++;
    }
  }
  return trees;
}
