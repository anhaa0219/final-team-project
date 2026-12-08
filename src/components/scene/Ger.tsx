'use client';
import { useMemo } from 'react';
import { LatheGeometry, Vector2 } from 'three';

const WALL = new LatheGeometry(
  [new Vector2(3.0, 0), new Vector2(3.08, 0.6), new Vector2(3.1, 1.2), new Vector2(3.02, 1.75)],
  28,
);
const ROOF = new LatheGeometry(
  [new Vector2(3.15, 1.7), new Vector2(2.2, 2.25), new Vector2(0.75, 2.85), new Vector2(0.7, 2.95)],
  28,
);

/** A Mongolian ger: bulging white felt wall, low roof, rope bands, crown ring and orange door. */
export function Ger({ position, turn = 0 }: { position: [number, number, number]; turn?: number }) {
  const bands = useMemo(() => [0.45, 1.3], []);
  return (
    <group position={position} rotation={[0, turn, 0]}>
      <mesh geometry={WALL} castShadow receiveShadow>
        <meshStandardMaterial color="#efe9dc" roughness={0.95} side={2} />
      </mesh>
      <mesh geometry={ROOF} castShadow>
        <meshStandardMaterial color="#e6dfcf" roughness={0.95} side={2} />
      </mesh>
      {bands.map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.1, 0.025, 6, 40]} />
          <meshStandardMaterial color="#5b4a3a" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 2.97, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.08, 20]} />
        <meshStandardMaterial color="#6b3d22" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.85, 3.06]}>
        <boxGeometry args={[0.9, 1.6, 0.12]} />
        <meshStandardMaterial color="#c8551f" roughness={0.6} />
      </mesh>
    </group>
  );
}
