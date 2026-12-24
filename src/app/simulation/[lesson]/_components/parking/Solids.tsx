'use client';
import type { Solid } from '@/lib/simLevels/parking/types';
import { SOLID_PAINTS } from '../../_lib/parking/paints';

const BAND = { height: 1.1, over: 0.02, colors: ['#e9b91c', '#1d1f22'] };
const STRIPES = 4;

/** Yellow and black round the foot of a pillar, as real covered car parks paint them. */
function PillarBand({ width, depth }: { width: number; depth: number }) {
  const step = BAND.height / STRIPES;
  return Array.from({ length: STRIPES }, (_, i) => (
    <mesh key={i} position={[0, step * (i + 0.5), 0]}>
      <boxGeometry args={[width + BAND.over, step, depth + BAND.over]} />
      <meshStandardMaterial color={BAND.colors[i % 2]} roughness={0.7} />
    </mesh>
  ));
}

/** Walls, pillars, fences, bins and garages: plain boxes standing where the judge knows them. */
export function Solids({ solids }: { solids: Solid[] }) {
  return solids.map(({ minX, maxX, minZ, maxZ, kind, height, paint }, i) => {
    const [width, depth] = [maxX - minX, maxZ - minZ];
    return (
      <group key={i} position={[(minX + maxX) / 2, 0, (minZ + maxZ) / 2]}>
        <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial color={paint ?? SOLID_PAINTS[kind]} roughness={0.9} />
        </mesh>
        {kind === 'pillar' && <PillarBand width={width} depth={depth} />}
        {kind === 'bin' && (
          <mesh position={[0, height + 0.05, 0]} castShadow>
            <boxGeometry args={[width + 0.1, 0.1, depth + 0.1]} />
            <meshStandardMaterial color="#23272b" roughness={0.6} />
          </mesh>
        )}
      </group>
    );
  });
}
