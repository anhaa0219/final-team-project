'use client';
import { Suspense, useMemo } from 'react';
import type { RoadMap, Rect } from '../_lib/map/buildMap';
import { Kerbs } from './Kerbs';
import { SurfacePatches } from './SurfacePatches';
import { TexturedSlab } from './TexturedSlab';

const PAVEMENT_M = 4;
const GRASS_REACH_M = 260;

function bounds(rects: Rect[]): Rect {
  return {
    minX: Math.min(...rects.map((r) => r.minX)),
    maxX: Math.max(...rects.map((r) => r.maxX)),
    minZ: Math.min(...rects.map((r) => r.minZ)),
    maxZ: Math.max(...rects.map((r) => r.maxZ)),
  };
}

/** Grass, concrete pavements, textured asphalt and kerbs of the level's roads. */
export function MapGround({ map }: { map: RoadMap }) {
  const all = useMemo(() => bounds(map.asphalt), [map]);
  return (
    <Suspense fallback={null}>
      <TexturedSlab rect={all} grow={GRASS_REACH_M} y={-0.03} kind="grass" tileM={24} />
      {map.asphalt.map((rect, i) => (
        <TexturedSlab
          key={`p${i}`}
          rect={rect}
          grow={PAVEMENT_M}
          y={-0.01}
          kind="pavement"
          tileM={3}
        />
      ))}
      {map.asphalt.map((rect, i) => (
        <TexturedSlab key={`a${i}`} rect={rect} grow={0} y={0.005} kind="asphalt" tileM={8} />
      ))}
      <SurfacePatches map={map} />
      <Kerbs map={map} />
    </Suspense>
  );
}
