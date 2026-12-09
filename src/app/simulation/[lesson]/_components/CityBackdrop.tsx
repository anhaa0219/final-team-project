'use client';
import { useFrame } from '@react-three/fiber';
import { use, useMemo } from 'react';
import { atmosphere } from '@/components/backdrop/atmosphere/atmosphere';
import { CityChunk } from '@/components/backdrop/city/CityChunk';
import { updateCityMaterials, useCityMaterials } from '@/components/backdrop/city/cityMaterials';
import { landmarksByChunk } from '@/components/backdrop/city/CityStreet';
import {
  updateGroundMaterials,
  useGroundMaterials,
} from '@/components/backdrop/city/groundMaterials';
import { loadUbCity, sliceCity } from '@/components/backdrop/city/ubCity';
import { CITY_SHIFT_X, placeChunks } from '../_lib/cityStretch';
import type { Scenario } from '../_lib/scenarios';

const SINK = -0.06; // side streets and lawns stay under the lesson's road and its paint

/**
 * Central Ulaanbaatar along the lesson road: the same OSM city as the home page, standing still
 * around a straight stretch of Peace Avenue. Its own lane paint and traffic lights are left
 * out so only the lesson's lines, signs and lights count.
 */
export function CityBackdrop({ scenario }: { scenario: Scenario }) {
  const city = use(loadUbCity());
  const chunks = useMemo(() => sliceCity(city), [city]);
  const extras = useMemo(() => landmarksByChunk(city), [city]);
  const placed = useMemo(
    () => placeChunks(city, scenario.roadLength, scenario.lessonNumber),
    [city, scenario.roadLength, scenario.lessonNumber],
  );
  const materials = useCityMaterials();
  const ground = useGroundMaterials();

  useFrame(() => {
    updateCityMaterials(materials, atmosphere.mood);
    updateGroundMaterials(ground, atmosphere.mood);
  });

  return (
    <group position={[CITY_SHIFT_X, SINK, 0]}>
      {placed.map(({ index, z }) => (
        <group key={index} position-z={z}>
          <CityChunk
            chunk={chunks[index]}
            city={city}
            materials={materials}
            ground={ground}
            extras={extras.get(index) ?? null}
            bare
          />
        </group>
      ))}
    </group>
  );
}
