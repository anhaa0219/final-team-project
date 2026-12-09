'use client';
import { useMemo } from 'react';
import { CanvasTexture, Color, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { useSurface } from '@/components/scene/useSurface';
import type { LiveMood } from '../atmosphere/atmosphere';
import { seeded } from './cityPlan';
import { context2d, makeCanvas } from './facadeArt';

const SNOW = new Color('#eef2f6');
const SLUSH = new Color('#b9bec4');
const BASE = {
  plaza: new Color('#c9c3ba'),
  grass: new Color('#9fb27a'),
  road: new Color('#7d7d7d'),
  footpath: new Color('#bdb7ad'),
  parking: new Color('#6b6b6b'),
  ground: new Color('#77746f'),
  roof: new Color('#5e5d5a'),
};

/** Large granite slabs in a running bond, one texture per 4 m, for the square. */
function pavingTexture() {
  const canvas = makeCanvas(512, 512);
  const context = context2d(canvas);
  const random = seeded(4242);
  const slab = 128; // 1 m
  for (let row = 0; row < 4; row++) {
    for (let col = -1; col < 4; col++) {
      const x = col * slab + (row % 2) * (slab / 2);
      const light = 74 + random() * 10;
      context.fillStyle = `hsl(${30 + random() * 12} ${8 + random() * 8}% ${light}%)`;
      context.fillRect(x + 2, row * slab + 2, slab - 4, slab - 4);
      context.fillStyle = `rgba(0,0,0,${0.03 + random() * 0.05})`; // speckle
      for (let i = 0; i < 60; i++)
        context.fillRect(x + random() * slab, row * slab + random() * slab, 2, 2);
    }
  }
  const map = new CanvasTexture(canvas);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

export type GroundMaterials = ReturnType<typeof useGroundMaterials>;

/**
 * Materials for everything off the avenue: the square's paving, lawns, side streets, car parks,
 * roofs, and the landmarks' marble, granite and bronze. Ground textures repeat every 4 m.
 */
export function useGroundMaterials() {
  const paving = useSurface('pavement', 1, 1);
  const grass = useSurface('grass', 1, 1);
  const asphalt = useSurface('asphalt', 1, 1);
  return useMemo(() => {
    const surface = (maps: typeof paving, color: Color) =>
      new MeshStandardMaterial({ ...maps, color: color.clone() });
    return {
      plaza: new MeshStandardMaterial({
        map: pavingTexture(),
        color: BASE.plaza.clone(),
        roughness: 0.7,
      }),
      grass: surface(grass, BASE.grass),
      road: surface(asphalt, BASE.road),
      footpath: surface(paving, BASE.footpath),
      parking: surface(asphalt, BASE.parking),
      ground: surface(paving, BASE.ground),
      roof: new MeshStandardMaterial({ color: BASE.roof.clone(), roughness: 0.92 }),
      marble: new MeshStandardMaterial({ color: '#eeebe4', roughness: 0.55, emissive: '#ffe2b0' }),
      granite: new MeshStandardMaterial({ color: '#5b4f4c', roughness: 0.6 }),
      bronze: new MeshStandardMaterial({ color: '#6e5a3c', roughness: 0.42, metalness: 0.75 }),
      signal: new MeshStandardMaterial({ color: '#0c3', emissive: '#1f6', emissiveIntensity: 2 }),
    };
  }, [paving, grass, asphalt]);
}

/** Seasons and weather on the ground: autumn lawns, wet shine, snow on everything flat. */
export function updateGroundMaterials(materials: GroundMaterials, mood: LiveMood) {
  const { wet, snowCover } = mood.fx;
  const { night, foliage } = mood.city;
  const layers: [MeshStandardMaterial, Color, number][] = [
    [materials.plaza, BASE.plaza, 0.95],
    [materials.footpath, BASE.footpath, 0.95],
    [materials.ground, BASE.ground, 0.9],
    [materials.roof, BASE.roof, 0.97],
    [materials.road, BASE.road, 0.6],
    [materials.parking, BASE.parking, 0.75],
  ];
  for (const [material, base, snowiness] of layers) {
    material.color.copy(base).multiplyScalar(1 - wet * 0.35);
    material.color.lerp(snowiness > 0.7 ? SNOW : SLUSH, snowCover * snowiness);
    material.roughness = 1 - wet * 0.6;
  }
  // Lawns follow the trees: green in summer, straw in autumn, white in winter. Tinting can't
  // whiten a coloured photo, so snow also glows a little (less by night).
  materials.grass.color
    .copy(BASE.grass)
    .lerp(foliage, 0.35)
    .lerp(SNOW, snowCover * 0.95);
  const snowGlow = snowCover * (0.5 - night * 0.38);
  for (const material of [materials.grass, materials.ground, materials.plaza]) {
    material.emissive.copy(SNOW).multiplyScalar(snowGlow);
  }
  materials.marble.emissiveIntensity = night * 0.32; // floodlit at night
  materials.signal.emissiveIntensity = 1.2 + night * 3;
}
