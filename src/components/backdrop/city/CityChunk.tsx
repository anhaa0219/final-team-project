'use client';
import type { Ref } from 'react';
import type { BufferGeometry, Group, Material } from 'three';
import type { CityMaterials } from './cityMaterials';
import type { GroundMaterials } from './groundMaterials';
import { Labels } from './Labels';
import type { Chunk, UbCity } from './ubCity';
import { useChunkParts, type ChunkExtras } from './useChunkParts';

type CityChunkProps = {
  chunk: Chunk;
  city: UbCity;
  materials: CityMaterials;
  ground: GroundMaterials;
  extras: ChunkExtras | null;
  /** Leaves out the avenue's paint and traffic lights (the lessons draw their own). */
  bare?: boolean;
  ref?: Ref<Group>;
};

type PartProps = { geometry: BufferGeometry | null; material: Material; shadows?: boolean };

/** One merged mesh, or nothing when the chunk has none of it. */
function Part({ geometry, material, shadows = false }: PartProps) {
  if (!geometry) return null;
  return <mesh geometry={geometry} material={material} castShadow={shadows} receiveShadow />;
}

/**
 * One 100 m slice of central Ulaanbaatar: OSM buildings, side streets, lawns and the square,
 * the avenue's pavements, lamps, lights and trees, statues and name tags. Static inside its
 * group; the street slides the group along as the car drives.
 */
export function CityChunk(props: CityChunkProps) {
  const { chunk, city, materials, ground, extras, bare = false, ref } = props;
  const parts = useChunkParts(chunk, city, extras);
  const { buildings, sidewalks, lamps, trees, statues, signals, plan, squareLamps } = parts;
  const [plaza, grass, parking] = parts.areas;
  const [asphalt, footpath] = parts.roads;

  return (
    <group ref={ref}>
      {buildings.facades.map((geometry, style) => (
        <Part key={`f${style}`} geometry={geometry} material={materials.facades[style]} shadows />
      ))}
      {buildings.shops.map((geometry, variant) => (
        <Part key={`s${variant}`} geometry={geometry} material={materials.shops[variant]} shadows />
      ))}
      <Part geometry={buildings.roofs} material={ground.roof} shadows />
      <group position-y={-0.06}>
        <Part geometry={parts.floor} material={ground.ground} />
        <Part geometry={plaza} material={ground.plaza} />
        <Part geometry={grass} material={ground.grass} />
        <Part geometry={parking} material={ground.parking} />
        <Part geometry={asphalt} material={ground.road} />
        <Part geometry={footpath} material={ground.footpath} />
      </group>
      <Part geometry={sidewalks.walks} material={materials.sidewalk} />
      <Part geometry={sidewalks.curbs} material={materials.curb} />
      {!bare && <Part geometry={parts.markings} material={materials.paint} />}
      <Part geometry={lamps.metal} material={materials.metal} shadows />
      <Part geometry={lamps.heads} material={materials.lampHead} />
      {!bare && <Part geometry={signals.metal} material={materials.metal} shadows />}
      {!bare && <Part geometry={signals.green} material={ground.signal} />}
      <Part geometry={trees.wood} material={materials.bark} shadows />
      <Part geometry={trees.crowns} material={materials.crown} shadows />
      <Part geometry={statues.granite} material={ground.granite} shadows />
      <Part geometry={statues.bronze} material={ground.bronze} shadows />
      <Part geometry={parts.colonnade} material={ground.marble} shadows />
      <Part geometry={squareLamps.metal} material={materials.metal} shadows />
      <Part geometry={squareLamps.globes} material={materials.lampHead} />
      {squareLamps.lights.map(({ x, z }) => (
        <sprite key={`q${x}:${z}`} material={materials.glow} position={[x, 8.9, z]} scale={3.4} />
      ))}
      {plan.lamps.map(({ x, z, side }) => (
        <group key={`${x}:${z}`} position={[x - side * 1.85, 0, z]}>
          <sprite material={materials.glow} position={[0, 7.65, 0]} scale={2.6} />
          <mesh material={materials.pool} position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[9, 9]} />
          </mesh>
        </group>
      ))}
      <Labels labels={chunk.labels} start={chunk.start} />
    </group>
  );
}
