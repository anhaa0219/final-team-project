'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import { Color, type Group, type MeshStandardMaterial } from 'three';
import { scrollSurface, useSurface } from '@/components/scene/useSurface';
import { atmosphere } from '../atmosphere/atmosphere';
import type { BackdropControls } from '../controls';
import { CityBlock } from './CityBlock';
import { updateCityMaterials, useCityMaterials } from './cityMaterials';
import { BLOCK, BLOCK_COUNT, CITY_LOOP, ROAD } from './cityPlan';

const ROAD_LENGTH = 470;
const ROAD_CENTRE_Z = 40 - ROAD_LENGTH / 2;
const ROAD_TILE = 4; // metres of road per asphalt texture tile
const ROAD_WIDTH = ROAD.right - ROAD.left;
const DRY = new Color('#8f8f8f');
const SLUSH = new Color('#c9ced4');

/** Where block `index` sits after the car has travelled `distance`: wraps from behind to ahead. */
export function blockZ(index: number, distance: number) {
  const z = (((-index * BLOCK.length + distance) % CITY_LOOP) + CITY_LOOP) % CITY_LOOP;
  return z + BLOCK.length + 20 - CITY_LOOP;
}

/** Endless city avenue: four blocks recycled ahead of the car, on a road that gets wet or snowy. */
export function CityStreet({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const materials = useCityMaterials();
  const asphalt = useSurface('asphalt', ROAD_WIDTH / ROAD_TILE, ROAD_LENGTH / ROAD_TILE);
  const road = useRef<MeshStandardMaterial>(null);
  const blocks = useRef<(Group | null)[]>([]);
  const seeds = useMemo(() => Array.from({ length: BLOCK_COUNT }, (_, i) => i + 1), []);

  useFrame(() => {
    const travelled = controlsRef.current.distance;
    blocks.current.forEach((block, i) => block?.position.set(0, 0, blockZ(i, travelled)));
    updateCityMaterials(materials, atmosphere.mood);
    if (!road.current) return;
    scrollSurface(road.current, travelled / ROAD_TILE);
    const { wet, snowCover } = atmosphere.mood.fx;
    road.current.roughness = 1 - wet * 0.78;
    road.current.color
      .copy(DRY)
      .multiplyScalar(1 - wet * 0.45)
      .lerp(SLUSH, snowCover * 0.62);
  });

  return (
    <group>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[(ROAD.left + ROAD.right) / 2, 0.005, ROAD_CENTRE_Z]}
        receiveShadow
      >
        <planeGeometry args={[ROAD_WIDTH, ROAD_LENGTH]} />
        <meshStandardMaterial ref={road} {...asphalt} color="#8f8f8f" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.06, -200]}>
        <planeGeometry args={[700, 700]} />
        <meshStandardMaterial color="#2c2d2f" roughness={0.95} />
      </mesh>
      {seeds.map((seed, i) => (
        <CityBlock
          key={seed}
          seed={seed}
          materials={materials}
          ref={(group) => {
            blocks.current[i] = group;
          }}
        />
      ))}
    </group>
  );
}
