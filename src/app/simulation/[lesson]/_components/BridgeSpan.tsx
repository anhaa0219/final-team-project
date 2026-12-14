'use client';
import { TILE } from '../_lib/map/geometry';
import type { Structure } from '../_lib/map/structures';

const PAVEMENT_M = 4;
const RAIL_HEIGHT_M = 1.1;

/** A river across the road, with railings along both sides of the deck. */
export function BridgeSpan({ structure }: { structure: Structure }) {
  const { centre, axis, halfWidth, area } = structure;
  const isNs = axis === 'ns';
  const river: [number, number] = [area.maxX - area.minX, area.maxZ - area.minZ];
  const railAt = halfWidth + PAVEMENT_M - 0.2;
  return (
    <group position={[centre.x, 0, centre.z]} rotation={[0, isNs ? 0 : Math.PI / 2, 0]}>
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={isNs ? river : [river[1], river[0]]} />
        <meshStandardMaterial color="#3d7ea6" roughness={0.25} metalness={0.1} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * railAt, RAIL_HEIGHT_M / 2, 0]}>
          <boxGeometry args={[0.3, RAIL_HEIGHT_M, TILE]} />
          <meshStandardMaterial color="#9aa0a6" />
        </mesh>
      ))}
    </group>
  );
}
