'use client';
import { useSurface } from '@/components/scene/useSurface';
import type { Rect } from '../_lib/map/buildMap';

type TexturedSlabProps = {
  rect: Rect;
  grow: number;
  y: number;
  kind: 'asphalt' | 'grass' | 'pavement';
  tileM: number; // metres covered by one copy of the texture
};

/** A flat rectangle of ground with a tiled PBR surface (colour, normal, roughness). */
export function TexturedSlab({ rect, grow, y, kind, tileM }: TexturedSlabProps) {
  const width = rect.maxX - rect.minX + grow * 2;
  const depth = rect.maxZ - rect.minZ + grow * 2;
  const surface = useSurface(kind, width / tileM, depth / tileM);
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position={[(rect.minX + rect.maxX) / 2, y, (rect.minZ + rect.maxZ) / 2]}
      receiveShadow
    >
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial {...surface} />
    </mesh>
  );
}
