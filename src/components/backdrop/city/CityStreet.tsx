'use client';
import { useFrame } from '@react-three/fiber';
import { use, useMemo, useRef, type RefObject } from 'react';
import { Color, type Group, type MeshStandardMaterial } from 'three';
import { scrollSurface, useSurface } from '@/components/scene/useSurface';
import { atmosphere } from '../atmosphere/atmosphere';
import type { BackdropControls } from '../controls';
import { CityChunk } from './CityChunk';
import { updateCityMaterials, useCityMaterials } from './cityMaterials';
import { ROAD } from './cityPlan';
import { updateGroundMaterials, useGroundMaterials } from './groundMaterials';
import type { Colonnade } from './landmarkGeometry';
import type { ChunkExtras } from './useChunkParts';
import { updateRoute } from './routeState';
import { loadUbCity, sliceCity, type UbCity } from './ubCity';

const ROAD_LENGTH = 900;
const ROAD_CENTRE_Z = 60 - ROAD_LENGTH / 2;
const ROAD_TILE = 4; // metres of road per asphalt texture tile
const ROAD_WIDTH = ROAD.right - ROAD.left;
const BEHIND = 160; // chunks wrap from this far behind the car to the far end of the loop
const AHEAD = 1000; // chunks further ahead than this are hidden (fog has them anyway)
const DRY = new Color('#8f8f8f');
const SLUSH = new Color('#c9ced4');

/** Where chunk `index` sits when the car is `travelled` metres along the loop. */
function chunkZ(index: number, travelled: number, city: UbCity) {
  const behind = travelled - index * city.chunk;
  return BEHIND - ((((BEHIND - behind) % city.length) + city.length) % city.length);
}

/** The Chinggis Khaan memorial colonnade runs between the statues of Ögedei and Kublai. */
function findColonnade(city: UbCity): Colonnade | null {
  const ends = city.statues.filter(({ n }) => /Өгөдэй|Хубилай/.test(n));
  if (ends.length !== 2) return null;
  const [a, b] = ends[0].s < ends[1].s ? ends : [ends[1], ends[0]];
  return { x: (a.x + b.x) / 2, from: a.s, to: b.s };
}

/** The memorial colonnade and the square's lamps, keyed by the chunk that builds them. */
export function landmarksByChunk(city: UbCity): Map<number, ChunkExtras> {
  const extras = new Map<number, ChunkExtras>();
  const slot = (s: number) => Math.floor(s / city.chunk);
  const colonnade = findColonnade(city);
  if (colonnade) extras.set(slot((colonnade.from + colonnade.to) / 2), { colonnade });
  const square = city.labels.find(({ n }) => n === 'Сүхбаатарын талбай');
  if (square && city.square) {
    const index = slot(square.s);
    extras.set(index, { colonnade: extras.get(index)?.colonnade ?? null, square: city.square });
  }
  return extras;
}

function moveChunks(groups: (Group | null)[], travelled: number, city: UbCity) {
  groups.forEach((group, index) => {
    if (!group) return;
    const z = chunkZ(index, travelled, city);
    group.position.set(0, 0, z);
    group.visible = z > -AHEAD;
  });
}

/**
 * Peace Avenue through central Ulaanbaatar, looped: the real city from OpenStreetMap in 100 m
 * chunks recycled around the car, on an avenue that gets wet or snowy with the weather.
 */
export function CityStreet({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const city = use(loadUbCity());
  const chunks = useMemo(() => sliceCity(city), [city]);
  const extras = useMemo(() => landmarksByChunk(city), [city]);
  const materials = useCityMaterials();
  const ground = useGroundMaterials();
  const asphalt = useSurface('asphalt', ROAD_WIDTH / ROAD_TILE, ROAD_LENGTH / ROAD_TILE);
  const road = useRef<MeshStandardMaterial>(null);
  const groups = useRef<(Group | null)[]>([]);

  useFrame(() => {
    const travelled = controlsRef.current.distance + city.start;
    moveChunks(groups.current, travelled, city);
    updateRoute(city, travelled);
    updateCityMaterials(materials, atmosphere.mood);
    updateGroundMaterials(ground, atmosphere.mood);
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
      {chunks.map((chunk) => (
        <CityChunk
          key={chunk.index}
          chunk={chunk}
          city={city}
          materials={materials}
          ground={ground}
          extras={extras.get(chunk.index) ?? null}
          ref={(group) => {
            groups.current[chunk.index] = group;
          }}
        />
      ))}
    </group>
  );
}
