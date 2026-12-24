'use client';
import type { Roof } from '@/lib/simLevels/parking/types';

const THICK_M = 0.3;
const LAMP = { length: 1.6, everyM: 6, rows: 3 };

/** The slab over a covered car park or a row of garages, with lamps glowing under it. */
export function RoofSlab({ roof }: { roof: Roof }) {
  const [width, depth] = [roof.maxX - roof.minX, roof.maxZ - roof.minZ];
  const perRow = Math.floor(depth / LAMP.everyM);
  const lamps = roof.lamps
    ? Array.from({ length: LAMP.rows * perRow }, (_, i) => ({
        x: ((i % LAMP.rows) + 0.5) * (width / LAMP.rows) - width / 2,
        z: (Math.floor(i / LAMP.rows) + 0.5) * (depth / perRow) - depth / 2,
      }))
    : [];
  return (
    <group position={[(roof.minX + roof.maxX) / 2, roof.height, (roof.minZ + roof.maxZ) / 2]}>
      <mesh position={[0, THICK_M / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, THICK_M, depth]} />
        {/* no light reaches its underside: a little glow stands in for the lamps */}
        <meshStandardMaterial
          color="#8f8c85"
          roughness={0.95}
          emissive="#8f8c85"
          emissiveIntensity={roof.lamps ? 0.35 : 0}
        />
      </mesh>
      {lamps.map(({ x, z }) => (
        <mesh key={`${x},${z}`} position={[x, -0.05, z]}>
          <boxGeometry args={[0.25, 0.08, LAMP.length]} />
          <meshStandardMaterial color="#ffffff" emissive="#fff6de" emissiveIntensity={1.6} />
        </mesh>
      ))}
    </group>
  );
}
