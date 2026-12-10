'use client';
import { useMemo } from 'react';
import type { RoadMap, Rect } from '../_lib/map/buildMap';

const PAVEMENT_M = 4;

function bounds(rects: Rect[]) {
  return {
    minX: Math.min(...rects.map((r) => r.minX)),
    maxX: Math.max(...rects.map((r) => r.maxX)),
    minZ: Math.min(...rects.map((r) => r.minZ)),
    maxZ: Math.max(...rects.map((r) => r.maxZ)),
  };
}

function Slab({ rect, grow, y, color }: { rect: Rect; grow: number; y: number; color: string }) {
  const width = rect.maxX - rect.minX + grow * 2;
  const depth = rect.maxZ - rect.minZ + grow * 2;
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position={[(rect.minX + rect.maxX) / 2, y, (rect.minZ + rect.maxZ) / 2]}
      receiveShadow
    >
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  );
}

/** Ground, pavements and asphalt of the level's roads. */
export function MapGround({ map }: { map: RoadMap }) {
  const all = useMemo(() => bounds(map.asphalt), [map]);
  return (
    <group>
      <Slab rect={all} grow={260} y={-0.02} color="#7d8a6a" />
      {map.asphalt.map((rect, i) => (
        <Slab key={`p${i}`} rect={rect} grow={PAVEMENT_M} y={-0.005} color="#a7a49c" />
      ))}
      {map.asphalt.map((rect, i) => (
        <Slab key={`a${i}`} rect={rect} grow={0} y={0.01} color="#45474b" />
      ))}
    </group>
  );
}
