'use client';
import { useTexture } from '@react-three/drei';
import { useMemo } from 'react';
import {
  RepeatWrapping,
  SRGBColorSpace,
  Vector2,
  type MeshStandardMaterial,
  type Texture,
} from 'three';

const SURFACES = {
  asphalt: '/textures/asphalt/asphalt_02',
  grass: '/textures/grass/aerial_grass_rock',
  pavement: '/textures/city/concrete_pavement',
} as const;

export type SurfaceMaps = {
  map: Texture;
  normalMap: Texture;
  roughnessMap: Texture;
  normalScale: Vector2;
};

/** Loads a Poly Haven PBR set (colour, normal, roughness) tiled `repeatX` × `repeatY` times. */
export function useSurface(
  kind: keyof typeof SURFACES,
  repeatX: number,
  repeatY: number,
): SurfaceMaps {
  const base = SURFACES[kind];
  const [map, normalMap, roughnessMap] = useTexture([
    `${base}_diff_1k.jpg`,
    `${base}_nor_gl_1k.jpg`,
    `${base}_rough_1k.jpg`,
  ]);
  return useMemo(() => {
    // Clones so two surfaces with different tiling can share the same image.
    const tiled = [map, normalMap, roughnessMap].map((texture) => {
      const copy = texture.clone();
      copy.wrapS = copy.wrapT = RepeatWrapping;
      copy.repeat.set(repeatX, repeatY);
      copy.anisotropy = 8;
      copy.needsUpdate = true;
      return copy;
    });
    tiled[0].colorSpace = SRGBColorSpace;
    return {
      map: tiled[0],
      normalMap: tiled[1],
      roughnessMap: tiled[2],
      normalScale: new Vector2(1, 1),
    };
  }, [map, normalMap, roughnessMap, repeatX, repeatY]);
}

/** Slides every map of a surface material along its length (v), e.g. for a scrolling road. */
export function scrollSurface(material: MeshStandardMaterial | null, tiles: number) {
  if (!material) return;
  for (const texture of [material.map, material.normalMap, material.roughnessMap]) {
    if (texture) texture.offset.y = tiles % 1;
  }
}
