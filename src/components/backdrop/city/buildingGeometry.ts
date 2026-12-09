import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import { FACADE_TILE, ROAD, SHOP_HEIGHT, STYLE_COUNT, seeded } from './cityPlan';
import { SHOP_STRIPS } from './shopList';
import { toLocal, type UbBuilding } from './ubCity';

const SHOP_TILE = 28; // metres of storefront per texture tile
const PARAPET = 0.7;
const SHOP_REACH = 60; // buildings this close to the avenue get shops on the ground floor

type Point = { x: number; z: number };

/** Collects triangles with normals, uvs and (optionally) per-vertex tint. */
class MeshBuilder {
  positions: number[] = [];
  normals: number[] = [];
  uvs: number[] = [];
  colors: number[] = [];
  vertex(x: number, y: number, z: number, normal: number[], u: number, v: number, tint?: Color) {
    this.positions.push(x, y, z);
    this.normals.push(...normal);
    this.uvs.push(u, v);
    if (tint) this.colors.push(tint.r, tint.g, tint.b);
  }
  geometry(): BufferGeometry | null {
    if (!this.positions.length) return null;
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uvs, 2));
    if (this.colors.length)
      geometry.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    geometry.computeBoundingSphere();
    return geometry;
  }
}

type Band = { bottom: number; top: number; tile: { width: number; height: number } };
type Offset = { u: number; v: number };

/** One horizontal band of walls around the ring, textured at real-world scale. */
function walls(out: MeshBuilder, ring: Point[], band: Band, offset: Offset, tint?: Color) {
  let along = offset.u * band.tile.width;
  const v0 = offset.v;
  const v1 = offset.v + (band.top - band.bottom) / band.tile.height;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    if (length < 0.05) continue;
    const normal = [(b.z - a.z) / length, 0, -(b.x - a.x) / length];
    // Seen from outside, a → b runs right to left, so u counts down: signs read the right way.
    const [u0, u1] = [-along / band.tile.width, -(along + length) / band.tile.width];
    const corners: [Point, number, number, number][] = [
      [a, band.bottom, u0, v0],
      [b, band.top, u1, v1],
      [b, band.bottom, u1, v0],
      [a, band.bottom, u0, v0],
      [a, band.top, u0, v1],
      [b, band.top, u1, v1],
    ];
    for (const [p, y, u, v] of corners) out.vertex(p.x, y, p.z, normal, u, v, tint);
    along += length;
  }
}

function roof(out: MeshBuilder, ring: Point[], y: number) {
  const contour = ring.map(({ x, z }) => new Vector2(x, z));
  for (const [i, j, k] of ShapeUtils.triangulateShape(contour, [])) {
    const [a, b, c] = [ring[i], ring[j], ring[k]];
    const upward = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z) > 0;
    for (const p of upward ? [a, b, c] : [a, c, b])
      out.vertex(p.x, y, p.z, [0, 1, 0], 0.005, 0.005);
  }
}

/** Counter-clockwise in (x, z), so (dz, -dx) points out of every wall. */
function outward(ring: Point[]): Point[] {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    area += a.x * b.z - b.x * a.z;
  }
  return area < 0 ? [...ring].reverse() : ring;
}

export type BuildingGeometry = {
  facades: (BufferGeometry | null)[]; // one per facade style, tinted per building
  shops: (BufferGeometry | null)[]; // one per storefront strip
  roofs: BufferGeometry | null; // roofs and parapets
};

/** Every OSM building of one chunk as a handful of merged meshes. */
export function buildBuildings(buildings: UbBuilding[], start: number): BuildingGeometry {
  const facades = Array.from({ length: STYLE_COUNT }, () => new MeshBuilder());
  const shops = Array.from({ length: SHOP_STRIPS }, () => new MeshBuilder());
  const roofs = new MeshBuilder();
  const tint = new Color();
  buildings.forEach((building, index) => {
    const ring = outward(toLocal(building.p, start));
    const [base, height] = [building.b / 10, building.h / 10];
    if (ring.length < 3 || height - base < 1) return;
    const random = seeded(index * 977 + Math.round(start));
    const offset = { u: Math.floor(random() * 8) / 8, v: Math.floor(random() * 4) / 8 };
    const nearAvenue = ring.some(({ x }) => Math.abs(x - ROAD.centre) < SHOP_REACH);
    const hasShops = nearAvenue && base === 0 && height > SHOP_HEIGHT + 3;
    const facadeBottom = hasShops ? SHOP_HEIGHT : base;
    if (hasShops) {
      const band = { bottom: 0, top: SHOP_HEIGHT, tile: { width: SHOP_TILE, height: SHOP_HEIGHT } };
      walls(shops[index % SHOP_STRIPS], ring, band, { u: offset.u * 4, v: 0 }, undefined);
    }
    tint.setHex(building.c);
    const band = { bottom: facadeBottom, top: height, tile: FACADE_TILE };
    walls(facades[Math.min(STYLE_COUNT - 1, building.st)], ring, band, offset, tint);
    const parapet = { bottom: height, top: height + PARAPET, tile: { width: 4, height: 4 } };
    walls(roofs, ring, parapet, { u: 0, v: 0 });
    roof(roofs, ring, height + 0.1);
  });
  return {
    facades: facades.map((builder) => builder.geometry()),
    shops: shops.map((builder) => builder.geometry()),
    roofs: roofs.geometry(),
  };
}
