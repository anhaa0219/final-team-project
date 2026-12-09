'use client';
import { useEffect, useMemo } from 'react';
import type { BufferGeometry } from 'three';
import { buildBuildings } from './buildingGeometry';
import { planAvenue, type Spot } from './cityPlan';
import { buildAreas, buildGroundSlab, buildRoads } from './groundGeometry';
import { buildColonnade, buildStatues, type Colonnade } from './landmarkGeometry';
import { plantParks } from './parkTrees';
import { buildSquareLamps } from './squareGeometry';
import { buildLamps, buildMarkings, buildSidewalks, buildSignals } from './streetGeometry';
import { buildTrees } from './treeGeometry';
import { toLocal, type Chunk, type UbCity } from './ubCity';

const GROUND_REACH = 480;

/** Landmarks built only in the chunk that holds them. */
export type ChunkExtras = { colonnade: Colonnade | null; square?: number[] };

/** Every geometry of one chunk, built once; disposed when the chunk goes away. */
export function useChunkParts(chunk: Chunk, city: UbCity, extras: ChunkExtras | null) {
  const parts = useMemo(() => {
    const { start } = chunk;
    const plan = planAvenue(start, city.chunk, city.junctions, city.crossings);
    const mapped: Spot[] = toLocal(chunk.trees, start).map(({ x, z }) => ({ x, z, side: 1 }));
    const parkTrees = [...mapped, ...plantParks(chunk.areas, chunk.roads, start)];
    return {
      plan,
      buildings: buildBuildings(chunk.buildings, start),
      roads: buildRoads(chunk.roads, start),
      areas: buildAreas(chunk.areas, start),
      floor: buildGroundSlab(city.chunk, GROUND_REACH),
      markings: buildMarkings(plan, start),
      sidewalks: buildSidewalks(plan),
      lamps: buildLamps(plan.lamps),
      signals: buildSignals(plan.signals),
      trees: buildTrees([...plan.trees, ...parkTrees]),
      statues: buildStatues(chunk.statues, start),
      colonnade: extras?.colonnade ? buildColonnade(extras.colonnade, start) : null,
      squareLamps: buildSquareLamps(extras?.square, start),
    };
  }, [chunk, city, extras]);

  useEffect(() => {
    const all: (BufferGeometry | null)[] = [
      ...parts.buildings.facades,
      ...parts.buildings.shops,
      parts.buildings.roofs,
      ...parts.roads,
      ...parts.areas,
      parts.floor,
      parts.markings,
      ...Object.values(parts.sidewalks),
      ...Object.values(parts.lamps),
      ...Object.values(parts.signals),
      ...Object.values(parts.trees),
      ...Object.values(parts.statues),
      parts.colonnade,
      parts.squareLamps.metal,
      parts.squareLamps.globes,
    ];
    return () => all.forEach((geometry) => geometry?.dispose());
  }, [parts]);

  return parts;
}
