'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import type { BufferGeometry, Material } from 'three';
import { atmosphere } from '@/components/backdrop/atmosphere/atmosphere';
import { buildBuildings } from '@/components/backdrop/city/buildingGeometry';
import { updateCityMaterials, useCityMaterials } from '@/components/backdrop/city/cityMaterials';
import {
  updateGroundMaterials,
  useGroundMaterials,
} from '@/components/backdrop/city/groundMaterials';
import { buildLamps } from '@/components/backdrop/city/streetGeometry';
import { buildTrees } from '@/components/backdrop/city/treeGeometry';
import type { RoadMap } from '../_lib/map/buildMap';
import { cityLots, streetLamps, streetTrees } from '../_lib/map/cityLots';

type PartProps = { geometry: BufferGeometry | null; material: Material; shadows?: boolean };

function Part({ geometry, material, shadows = false }: PartProps) {
  if (!geometry) return null;
  return <mesh geometry={geometry} material={material} castShadow={shadows} receiveShadow />;
}

/** Ulaanbaatar-style blocks, shops, street trees and lamps around the level (home-page art). */
export function LevelCity({ map, seed }: { map: RoadMap; seed: number }) {
  const materials = useCityMaterials();
  const ground = useGroundMaterials();
  const parts = useMemo(() => {
    const lamps = streetLamps(map);
    // buildLamps leans the arm along x: east–west roads are built turned a quarter and turned back.
    const across = lamps.filter((l) => l.axis === 'ew').map((l) => ({ ...l, x: -l.z, z: l.x }));
    return {
      buildings: buildBuildings(cityLots(map, seed), 0),
      trees: buildTrees(streetTrees(map, seed)),
      lampsNs: buildLamps(lamps.filter((l) => l.axis === 'ns')),
      lampsEw: buildLamps(across),
    };
  }, [map, seed]);

  useFrame(() => {
    updateCityMaterials(materials, atmosphere.mood);
    updateGroundMaterials(ground, atmosphere.mood);
  });

  const { buildings, trees, lampsNs, lampsEw } = parts;
  return (
    <group>
      {buildings.facades.map((geometry, style) => (
        <Part key={`f${style}`} geometry={geometry} material={materials.facades[style]} shadows />
      ))}
      {buildings.shops.map((geometry, variant) => (
        <Part key={`s${variant}`} geometry={geometry} material={materials.shops[variant]} shadows />
      ))}
      <Part geometry={buildings.roofs} material={ground.roof} shadows />
      <Part geometry={trees.wood} material={materials.bark} shadows />
      <Part geometry={trees.crowns} material={materials.crown} shadows />
      <Part geometry={lampsNs.metal} material={materials.metal} shadows />
      <Part geometry={lampsNs.heads} material={materials.lampHead} />
      <group rotation-y={Math.PI / 2}>
        <Part geometry={lampsEw.metal} material={materials.metal} shadows />
        <Part geometry={lampsEw.heads} material={materials.lampHead} />
      </group>
    </group>
  );
}
