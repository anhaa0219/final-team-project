import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import { toLocal, type UbArea, type UbRoad } from './ubCity';

type Point = { x: number; z: number };

// Heights above the ground plane, so overlapping layers never flicker.
const AREA_Y = [0.05, 0.03, 0.02]; // square paving, grass, car parks
const ROAD_Y = [0.04, 0.045]; // asphalt, footpaths
const UV_METRES = 4; // ground textures repeat every 4 m

class FlatBuilder {
  positions: number[] = [];
  uvs: number[] = [];
  push(p: Point, y: number) {
    this.positions.push(p.x, y, p.z);
    this.uvs.push(p.x / UV_METRES, p.z / UV_METRES);
  }
  /** Adds a triangle facing up whatever its winding. */
  triangle(a: Point, b: Point, c: Point, y: number) {
    const up = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z) > 0;
    for (const p of up ? [a, b, c] : [a, c, b]) this.push(p, y);
  }
  geometry(): BufferGeometry | null {
    if (!this.positions.length) return null;
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uvs, 2));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }
}

/** A polyline widened into a flat ribbon, with mitred joints. */
function ribbon(out: FlatBuilder, line: Point[], width: number, y: number) {
  const half = width / 2;
  const sides = line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const [nx, nz] = [-(b.z - a.z) / length, (b.x - a.x) / length];
    return [
      { x: p.x + nx * half, z: p.z + nz * half },
      { x: p.x - nx * half, z: p.z - nz * half },
    ];
  });
  for (let i = 1; i < sides.length; i++) {
    const [[a, b], [c, d]] = [sides[i - 1], sides[i]];
    out.triangle(a, b, c, y);
    out.triangle(b, d, c, y);
  }
  // Round-ish caps hide the seams where two streets meet.
  for (const end of [line[0], line[line.length - 1]]) {
    for (let k = 0; k < 8; k++) {
      const [t0, t1] = [(k / 8) * Math.PI * 2, ((k + 1) / 8) * Math.PI * 2];
      const rim = (t: number) => ({ x: end.x + Math.cos(t) * half, z: end.z + Math.sin(t) * half });
      out.triangle(end, rim(t0), rim(t1), y - 0.002);
    }
  }
}

/** Side streets and footpaths of one chunk: [asphalt, paving]. */
export function buildRoads(roads: UbRoad[], start: number): (BufferGeometry | null)[] {
  const layers = [new FlatBuilder(), new FlatBuilder()];
  for (const road of roads) {
    const line = toLocal(road.p, start);
    if (line.length > 1) ribbon(layers[road.k] ?? layers[0], line, road.w, ROAD_Y[road.k] ?? 0.04);
  }
  return layers.map((layer) => layer.geometry());
}

/** Drops a closing point that repeats the first (the triangulator would drop it otherwise). */
function open(ring: Point[]): Point[] {
  const [first, last] = [ring[0], ring[ring.length - 1]];
  const closed = ring.length > 1 && Math.hypot(first.x - last.x, first.z - last.z) < 0.05;
  return closed ? ring.slice(0, -1) : ring;
}

/** Square paving, grass and car parks of one chunk, holes and all. */
export function buildAreas(areas: UbArea[], start: number): (BufferGeometry | null)[] {
  const layers = [new FlatBuilder(), new FlatBuilder(), new FlatBuilder()];
  for (const area of areas) {
    const outer = open(toLocal(area.p, start));
    const holes = area.holes.map((hole) => open(toLocal(hole, start))).filter((h) => h.length > 2);
    if (outer.length < 3) continue;
    const all = [...outer, ...holes.flat()];
    const toVector = (ring: Point[]) => ring.map(({ x, z }) => new Vector2(x, z));
    const triangles = ShapeUtils.triangulateShape(toVector(outer), holes.map(toVector));
    const layer = layers[area.k] ?? layers[2];
    for (const [i, j, k] of triangles)
      layer.triangle(all[i], all[j], all[k], AREA_Y[area.k] ?? 0.02);
  }
  return layers.map((layer) => layer.geometry());
}

/** The plain ground under one chunk (yards, gaps between buildings), out to `reach` metres. */
export function buildGroundSlab(length: number, reach: number): BufferGeometry | null {
  const out = new FlatBuilder();
  const [a, b, c, d] = [
    { x: -reach, z: 0 },
    { x: reach, z: 0 },
    { x: reach, z: -length },
    { x: -reach, z: -length },
  ];
  out.triangle(a, b, c, 0);
  out.triangle(a, c, d, 0);
  return out.geometry();
}
