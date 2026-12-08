'use client';
import { useMemo, type Ref } from 'react';
import { PlaneGeometry, type MeshStandardMaterial } from 'three';
import { useSurface } from './useSurface';

type TerrainProps = {
  width: number;
  length: number;
  centreZ: number;
  flatHalfWidth?: number;
  materialRef?: Ref<MeshStandardMaterial>;
};

/** Height of the rolling steppe at (x, z). Flat near the road, rising into broad hills further out. */
export function terrainHeight(x: number, z: number, flatHalfWidth: number): number {
  const away = Math.max(0, Math.abs(x) - flatHalfWidth);
  const blend = Math.min(1, away / 220);
  // Broad, gentle steppe swells; real relief only far from the road.
  const hills =
    Math.sin(x * 0.008 + 1.3) * Math.cos(z * 0.006) * 9 +
    Math.sin(x * 0.021 + z * 0.013) * 2.5 +
    Math.sin(z * 0.04 + x * 0.005) * 0.6;
  return (
    (hills + 7) * blend * blend + Math.sin(x * 0.2 + z * 0.13) * 0.08 * Math.min(1, away / 8) - 0.05
  );
}

/** One big displaced, textured ground mesh — the grass, hills and shoulders around the road. */
export function Terrain({ width, length, centreZ, flatHalfWidth = 9, materialRef }: TerrainProps) {
  const surface = useSurface('grass', width / 9, length / 9);
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(width, length, 140, 180);
    plane.rotateX(-Math.PI / 2);
    const positions = plane.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i) + centreZ;
      positions.setY(i, terrainHeight(x, z, flatHalfWidth));
    }
    plane.computeVertexNormals();
    return plane;
  }, [width, length, centreZ, flatHalfWidth]);

  return (
    <mesh geometry={geometry} position={[0, 0, centreZ]} receiveShadow>
      <meshStandardMaterial ref={materialRef} {...surface} color="#c9c19a" />
    </mesh>
  );
}
