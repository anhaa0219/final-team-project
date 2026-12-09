'use client';
import type { Ref } from 'react';
import { DoubleSide, type Group } from 'three';

/** An open umbrella held just above a walker's head. Hidden until it rains. */
export function Umbrella({ color, ref }: { color: string; ref?: Ref<Group> }) {
  return (
    <group ref={ref} position={[0.18, 0, 0.08]} visible={false}>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.08, 0]}>
        <coneGeometry args={[0.58, 0.28, 16, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.35} side={DoubleSide} />
      </mesh>
    </group>
  );
}
