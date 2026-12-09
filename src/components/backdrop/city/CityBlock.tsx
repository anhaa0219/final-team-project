'use client';
import { useMemo, type Ref } from 'react';
import type { Group } from 'three';
import { buildBuildings } from './buildingGeometry';
import type { CityMaterials } from './cityMaterials';
import { BLOCK, planBlock } from './cityPlan';
import { buildLamps, buildMarkings, buildSidewalks } from './streetGeometry';
import { buildTrees } from './treeGeometry';

type CityBlockProps = { seed: number; materials: CityMaterials; ref?: Ref<Group> };

/**
 * One block of the avenue: buildings with shops, pavements, lamps, trees, road markings and the
 * cross street at its far end. Everything is static inside the group; the street slides the group.
 */
export function CityBlock({ seed, materials, ref }: CityBlockProps) {
  const parts = useMemo(() => {
    const plan = planBlock(seed);
    return {
      plan,
      buildings: buildBuildings(plan.buildings),
      markings: buildMarkings(),
      sidewalks: buildSidewalks(),
      lamps: buildLamps(plan.lamps),
      trees: buildTrees(plan.trees),
    };
  }, [seed]);
  const { buildings, sidewalks, lamps, trees, plan } = parts;

  return (
    <group ref={ref}>
      {buildings.facades.map(
        (geometry, style) =>
          geometry && (
            <mesh
              key={`f${style}`}
              geometry={geometry}
              material={materials.facades[style]}
              castShadow
              receiveShadow
            />
          ),
      )}
      {buildings.shops.map(
        (geometry, variant) =>
          geometry && (
            <mesh
              key={`s${variant}`}
              geometry={geometry}
              material={materials.shops[variant]}
              castShadow
              receiveShadow
            />
          ),
      )}
      {buildings.trim && (
        <mesh geometry={buildings.trim} material={materials.trim} castShadow receiveShadow />
      )}
      <mesh geometry={sidewalks.walks} material={materials.sidewalk} receiveShadow />
      <mesh geometry={sidewalks.curbs} material={materials.curb} receiveShadow />
      <mesh geometry={parts.markings} material={materials.paint} receiveShadow />
      <mesh geometry={lamps.metal} material={materials.metal} castShadow />
      <mesh geometry={lamps.heads} material={materials.lampHead} />
      <mesh geometry={trees.wood} material={materials.bark} castShadow />
      <mesh geometry={trees.crowns} material={materials.crown} castShadow receiveShadow />
      {plan.lamps.map(({ x, z, side }) => (
        <group key={`${x}:${z}`} position={[x - side * 1.85, 0, z]}>
          <sprite material={materials.glow} position={[0, 7.65, 0]} scale={2.6} />
          <mesh material={materials.pool} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[9, 9]} />
          </mesh>
        </group>
      ))}
      <mesh
        position={[0, -0.03, -(BLOCK.length + BLOCK.frontage) / 2]}
        rotation-x={-Math.PI / 2}
        receiveShadow
      >
        <planeGeometry args={[260, BLOCK.length - BLOCK.frontage]} />
        <meshStandardMaterial color="#3a3b3d" roughness={0.9} />
      </mesh>
    </group>
  );
}
