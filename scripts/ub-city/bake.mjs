// Bakes central Ulaanbaatar from OpenStreetMap into public/city/ub-peace-avenue.json for the 3D
// backdrop: a drive west along Peace Avenue past Sükhbaatar Square, with real buildings, roads,
// parks, trees and statues. Run: node scripts/ub-city/bake.mjs   (data © OpenStreetMap, ODbL)
import { mkdir, writeFile } from 'node:fs/promises';
import { buildRoute, densify, ringArea, simplifyRing, toMetres, toRouteFrame } from './geo.mjs';
import {
  describeArea,
  describeBuilding,
  describeRoad,
  labelOf,
  SQUARE_NAME,
  statueKind,
} from './features.mjs';
import { download } from './overpass.mjs';
import { findJunctions, roadPieces } from './roads.mjs';

const OUT = 'public/city/ub-peace-avenue.json';
const ROUTE_LON = { east: 106.9325, west: 106.8985 };
const AVENUE = /тайв?а?ны өргөн чөлөө/i;
const CHUNK = 100;
const REACH = 450; // metres either side of the avenue worth keeping

const dm = (value) => Math.round(value * 10); // decimetres keep the file small
const flat = (ring) => ring.flatMap(({ x, s }) => [dm(x), dm(s)]);

function routeFrom(elements) {
  const westbound = elements.filter(({ type, tags = {}, geometry }) => {
    if (type !== 'way' || !AVENUE.test(tags.name ?? '') || tags.oneway !== 'yes') return false;
    return geometry[0].lon > geometry[geometry.length - 1].lon;
  });
  const points = westbound
    .flatMap(({ geometry }) => geometry)
    .filter(({ lon }) => lon <= ROUTE_LON.east && lon >= ROUTE_LON.west)
    .sort((a, b) => b.lon - a.lon);
  return buildRoute(points.map(toMetres));
}

function outerRings(element) {
  if (element.type === 'way') return element.geometry ? [element.geometry] : [];
  const outers = (element.members ?? []).filter((m) => m.role === 'outer' && m.geometry);
  return outers.map((m) => m.geometry).filter((g) => g.length > 3);
}
const innerRings = (element) =>
  (element.members ?? []).filter((m) => m.role === 'inner' && m.geometry?.length > 3);

const centre = (ring) => ({
  x: ring.reduce((sum, p) => sum + p.x, 0) / ring.length,
  s: ring.reduce((sum, p) => sum + p.s, 0) / ring.length,
});

async function bake() {
  const elements = await download();
  const route = routeFrom(elements);
  const length = Math.floor(route.length / CHUNK) * CHUNK;
  const frame = (point) => toRouteFrame(route, point);
  const inRange = ({ x, s }) => s >= 0 && s < length && Math.abs(x) < REACH;
  const city = { length, chunk: CHUNK, buildings: [], roads: [], areas: [], trees: [] };
  Object.assign(city, { labels: [], statues: [], crossings: [] });

  for (const element of elements) {
    const tags = element.tags ?? {};
    if (tags.building && !tags['building:part']) {
      const description = describeBuilding(element);
      for (const geometry of outerRings(element)) {
        const setback = description.landmark?.setback ?? -Infinity;
        const points = geometry.slice(0, -1).map(frame);
        let ring = simplifyRing(points.map((p) => ({ ...p, x: Math.max(p.x, setback) })));
        if (ring.length < 3 || !inRange(centre(ring))) continue;
        if (ringArea(ring) < 0) ring = ring.reverse();
        const { height, base, style, tint } = description;
        city.buildings.push({ p: flat(ring), h: dm(height), b: dm(base), st: style, c: tint });
        const label = labelOf(tags, description);
        if (label) {
          city.labels.push({ n: label, ...centre(ring), y: height + 4 });
          tags.name = undefined; // one label per building, even with several outlines
        }
      }
      continue;
    }
    const kind = describeArea(tags);
    if (kind !== null && (element.type === 'relation' || element.geometry?.length > 3)) {
      for (const geometry of outerRings(element)) {
        const ring = densify(geometry, 15).map(frame);
        if (!inRange(centre(ring))) continue;
        const holes = innerRings(element).map((m) => flat(densify(m.geometry, 15).map(frame)));
        city.areas.push({ k: kind, p: flat(ring), holes });
        if (kind === 0) holes.forEach((hole) => city.areas.push({ k: 1, p: hole, holes: [] }));
        if (tags.name === SQUARE_NAME) {
          city.labels.push({ n: SQUARE_NAME, ...centre(ring), y: 9 });
          city.square = flat(ring);
        }
      }
      continue;
    }
    const road = tags.highway && !AVENUE.test(tags.name ?? '') ? describeRoad(tags) : null;
    if (road && element.geometry) {
      const reach = road.kind === 1 ? 120 : 300; // footpaths only near the avenue
      const pieces = roadPieces(densify(element.geometry, 10).map(frame), length);
      for (const piece of pieces.filter((part) => part.some((p) => Math.abs(p.x) < reach))) {
        city.roads.push({ w: road.width, k: road.kind, p: flat(piece) });
      }
      continue;
    }
    if (element.type !== 'node') continue;
    const spot = frame(element);
    if (!inRange(spot)) continue;
    const onAvenue = Math.abs(spot.x + 3.5) < 14;
    if (tags.highway === 'crossing' && onAvenue) city.crossings.push(Math.round(spot.s));
    if (tags.natural === 'tree' && Math.abs(spot.x + 3.5) > 15)
      city.trees.push(dm(spot.x), dm(spot.s));
    if (tags.memorial === 'statue') {
      city.statues.push({ n: tags.name ?? '', k: statueKind(tags.name), x: spot.x, s: spot.s });
    }
  }

  city.junctions = findJunctions(elements, frame, length, AVENUE);
  const square = city.labels.find((label) => label.n === SQUARE_NAME);
  city.start = square ? Math.max(0, square.s - 380) : 0;
  await mkdir('public/city', { recursive: true });
  city.crossings = [...new Set(city.crossings.map((s) => Math.round(s / 8) * 8))].sort(
    (a, b) => a - b,
  );
  await writeFile(OUT, JSON.stringify(city));
  const counts = Object.entries(city).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length : v}`);
  console.error(`Wrote ${OUT} (${counts.join(', ')})`);
}

bake().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
