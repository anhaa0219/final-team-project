'use client';
import { useMemo } from 'react';
import { crossIdOf, type RoadMap } from '../_lib/map/buildMap';
import { cellCentre, ISLAND_M } from '../_lib/map/geometry';

const KERB_H = 0.18;
const KERB_W = 0.3;
const SHRUBS = 6;
const SHRUB_RING_M = ISLAND_M * 0.55;

/**
 * The raised round island in the middle of every roundabout: a kerb ring round a grass top,
 * a ring of shrubs and a small tree in the centre. The ring road's signs come with the map.
 */
export function RoundaboutIslands({ map }: { map: RoadMap }) {
  const islands = useMemo(
    () =>
      map.tiles.flatMap((tile) =>
        tile.kind === 'cross' && tile.round
          ? [{ id: crossIdOf(tile), ...cellCentre(tile.at) }]
          : [],
      ),
    [map],
  );
  return (
    <>
      {islands.map(({ id, x, z }) => (
        <group key={id} position={[x, 0, z]}>
          <mesh position={[0, KERB_H / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[ISLAND_M, ISLAND_M, KERB_H, 40]} />
            <meshStandardMaterial color="#b9b6ae" roughness={0.85} />
          </mesh>
          <mesh position={[0, KERB_H + 0.01, 0]} receiveShadow>
            <cylinderGeometry args={[ISLAND_M - KERB_W, ISLAND_M - KERB_W, 0.04, 40]} />
            <meshStandardMaterial color="#5f9f4a" roughness={1} />
          </mesh>
          {Array.from({ length: SHRUBS }, (_, i) => {
            const angle = (i / SHRUBS) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[
                  Math.cos(angle) * SHRUB_RING_M,
                  KERB_H + 0.3,
                  Math.sin(angle) * SHRUB_RING_M,
                ]}
                scale-y={0.75}
                castShadow
              >
                <icosahedronGeometry args={[0.5, 1]} />
                <meshStandardMaterial color="#3f7f35" flatShading />
              </mesh>
            );
          })}
          <mesh position={[0, KERB_H + 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 2.2, 8]} />
            <meshStandardMaterial color="#6b4a2f" />
          </mesh>
          <mesh position={[0, KERB_H + 2.9, 0]} castShadow>
            <icosahedronGeometry args={[1.2, 1]} />
            <meshStandardMaterial color="#2f6d2a" flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
}
