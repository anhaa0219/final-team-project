import { z } from 'zod';

// Central Ulaanbaatar along Peace Avenue, baked from OpenStreetMap by scripts/ub-city/bake.mjs.
// Coordinates are in the driving frame: `s` metres along the route, `x` metres to its right.
// Rings, polylines and trees are flat [x, s, x, s, …] lists in decimetres.
const UB_CITY_URL = '/city/ub-peace-avenue.json';

const flat = z.array(z.number());
const named = z.object({ n: z.string(), x: z.number(), s: z.number() });

const UbCitySchema = z.object({
  length: z.number().positive(),
  chunk: z.number().positive(),
  start: z.number(),
  buildings: z.array(
    z.object({ p: flat, h: z.number(), b: z.number(), st: z.number(), c: z.number() }),
  ),
  roads: z.array(z.object({ w: z.number(), k: z.number(), p: flat })),
  areas: z.array(z.object({ k: z.number(), p: flat, holes: z.array(flat) })),
  trees: flat,
  labels: z.array(named.extend({ y: z.number() })),
  statues: z.array(named.extend({ k: z.enum(['equestrian', 'seated', 'standing']) })),
  junctions: z.array(z.object({ s: z.number(), side: z.number() })),
  crossings: z.array(z.number()),
  square: flat.optional(), // outline of Sükhbaatar Square
});

export type UbCity = z.infer<typeof UbCitySchema>;
export type UbBuilding = UbCity['buildings'][number];
export type UbRoad = UbCity['roads'][number];
export type UbArea = UbCity['areas'][number];
export type UbLabel = UbCity['labels'][number];
export type UbStatue = UbCity['statues'][number];
export type Junction = UbCity['junctions'][number];

let request: Promise<UbCity> | null = null;

/** The baked city, fetched once and checked; suspend on it with React's `use`. */
export function loadUbCity(): Promise<UbCity> {
  request ??= fetch(UB_CITY_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`City data: HTTP ${response.status}`);
      return response.json();
    })
    .then((data: unknown) => UbCitySchema.parse(data))
    .catch((error: unknown) => {
      request = null; // let a later mount try again
      throw error;
    });
  return request;
}

/** Decimetre pairs → points in a chunk's local frame (x right, z = -(s - start) ahead). */
export function toLocal(points: number[], start: number): { x: number; z: number }[] {
  const local: { x: number; z: number }[] = [];
  for (let i = 0; i + 1 < points.length; i += 2) {
    local.push({ x: points[i] / 10, z: -(points[i + 1] / 10 - start) });
  }
  return local;
}

export type Chunk = {
  index: number;
  start: number; // s where the chunk begins
  buildings: UbBuilding[];
  roads: UbRoad[];
  areas: UbArea[];
  trees: number[];
  labels: UbLabel[];
  statues: UbStatue[];
};

const middleS = (points: number[]) => {
  let total = 0;
  for (let i = 1; i < points.length; i += 2) total += points[i];
  return total / (points.length / 2) / 10;
};

/** Splits the city into chunk-long slices (by each feature's middle) so they can be recycled. */
export function sliceCity(city: UbCity): Chunk[] {
  const count = Math.round(city.length / city.chunk);
  const chunks: Chunk[] = Array.from({ length: count }, (_, index) => ({
    index,
    start: index * city.chunk,
    ...{ buildings: [], roads: [], areas: [], trees: [], labels: [], statues: [] },
  }));
  const slot = (s: number) => chunks[Math.min(count - 1, Math.max(0, Math.floor(s / city.chunk)))];
  city.buildings.forEach((building) => slot(middleS(building.p)).buildings.push(building));
  city.roads.forEach((road) => slot(middleS(road.p)).roads.push(road));
  city.areas.forEach((area) => slot(middleS(area.p)).areas.push(area));
  city.labels.forEach((label) => slot(label.s).labels.push(label));
  city.statues.forEach((statue) => slot(statue.s).statues.push(statue));
  for (let i = 0; i + 1 < city.trees.length; i += 2) {
    slot(city.trees[i + 1] / 10).trees.push(city.trees[i], city.trees[i + 1]);
  }
  return chunks;
}
