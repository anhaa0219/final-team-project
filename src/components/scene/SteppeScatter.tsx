'use client';
import { useMemo } from 'react';
import { Ger } from './Ger';
import { InstancedProps, type Placement } from './InstancedProps';
import { terrainHeight } from './Terrain';

type SteppeScatterProps = { fromZ: number; toZ: number; flatHalfWidth?: number; seed?: number };

function random(seed: number) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/** Rocks, small birch groves and a few ger camps, sitting on the terrain surface. */
export function SteppeScatter({ fromZ, toZ, flatHalfWidth = 9, seed = 5 }: SteppeScatterProps) {
  const { rocks, trunks, crowns, gers } = useMemo(() => {
    const next = random(seed);
    const spot = (minX: number, spread: number) => {
      const x = (next() < 0.5 ? -1 : 1) * (minX + next() * spread);
      const z = fromZ - next() * (fromZ - toZ);
      return { x, z, y: terrainHeight(x, z, flatHalfWidth) };
    };
    const rocks: Placement[] = Array.from({ length: 140 }, () => ({
      ...spot(7, 160),
      scale: 0.2 + next() * next() * 1.6,
      turn: next() * 6,
    }));
    const groves = Array.from({ length: 9 }, () => spot(30, 140));
    const trunks: Placement[] = [];
    const crowns: Placement[] = [];
    groves.forEach((grove) => {
      for (let i = 0; i < 6; i++) {
        const x = grove.x + (next() - 0.5) * 14;
        const z = grove.z + (next() - 0.5) * 14;
        const y = terrainHeight(x, z, flatHalfWidth);
        const scale = 0.7 + next() * 0.6;
        trunks.push({ x, y: y + 2.2 * scale, z, scale });
        crowns.push({
          x,
          y: y + 4.6 * scale,
          z,
          scale: scale * (0.9 + next() * 0.4),
          turn: next() * 6,
        });
      }
    });
    const gers = Array.from({ length: 5 }, () => ({ ...spot(40, 110), turn: next() * 6 }));
    return { rocks, trunks, crowns, gers };
  }, [fromZ, toZ, flatHalfWidth, seed]);

  return (
    <group>
      <InstancedProps items={rocks}>
        <dodecahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color="#8d867a" roughness={0.95} flatShading />
      </InstancedProps>
      <InstancedProps items={trunks}>
        <cylinderGeometry args={[0.09, 0.14, 4.4, 6]} />
        <meshStandardMaterial color="#d9d4c8" roughness={0.8} />
      </InstancedProps>
      <InstancedProps items={crowns}>
        <icosahedronGeometry args={[1.9, 1]} />
        <meshStandardMaterial color="#5f7a3a" roughness={0.9} flatShading />
      </InstancedProps>
      {gers.map((ger, i) => (
        <Ger key={i} position={[ger.x, ger.y, ger.z]} turn={ger.turn} />
      ))}
    </group>
  );
}
