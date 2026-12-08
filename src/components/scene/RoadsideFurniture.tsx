'use client';
import { useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { InstancedProps, type Placement } from './InstancedProps';

type RoadsideProps = { fromZ: number; toZ: number; roadHalfWidth: number };

/** White delineator posts with a black band on both edges, and a wooden power line on the left. */
export function RoadsideFurniture({ fromZ, toZ, roadHalfWidth }: RoadsideProps) {
  const posts = useMemo(() => {
    const list: Placement[] = [];
    for (let z = fromZ; z > toZ; z -= 25) {
      list.push(
        { x: -roadHalfWidth - 1.4, y: 0.5, z },
        { x: roadHalfWidth + 1.4, y: 0.5, z: z - 12 },
      );
    }
    return list;
  }, [fromZ, toZ, roadHalfWidth]);
  const poles = useMemo(() => {
    const list: Placement[] = [];
    for (let z = fromZ; z > toZ; z -= 45) list.push({ x: -roadHalfWidth - 6, y: 0, z });
    return list;
  }, [fromZ, toZ, roadHalfWidth]);
  const wires = useMemo(() => {
    const points: number[] = [];
    for (let i = 0; i < poles.length - 1; i++) {
      for (const offset of [-0.8, 0.8]) {
        const [a, b] = [poles[i], poles[i + 1]];
        for (let s = 0; s < 8; s++) {
          const t0 = s / 8;
          const t1 = (s + 1) / 8;
          const sag = (t: number) => 7.4 - Math.sin(t * Math.PI) * 0.9;
          points.push(a.x + offset, sag(t0), a.z + (b.z - a.z) * t0);
          points.push(a.x + offset, sag(t1), a.z + (b.z - a.z) * t1);
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    return geometry;
  }, [poles]);

  return (
    <group>
      <InstancedProps items={posts}>
        <boxGeometry args={[0.12, 1, 0.12]} />
        <meshStandardMaterial color="#f1f1ee" roughness={0.6} />
      </InstancedProps>
      <InstancedProps items={posts.map((post) => ({ ...post, y: 0.82 }))}>
        <boxGeometry args={[0.13, 0.16, 0.13]} />
        <meshStandardMaterial color="#151515" roughness={0.6} />
      </InstancedProps>
      <InstancedProps items={poles.map((pole) => ({ ...pole, y: 4 }))}>
        <cylinderGeometry args={[0.11, 0.15, 8, 8]} />
        <meshStandardMaterial color="#5e4a37" roughness={0.95} />
      </InstancedProps>
      <InstancedProps items={poles.map((pole) => ({ ...pole, y: 7.6 }))}>
        <boxGeometry args={[2, 0.12, 0.12]} />
        <meshStandardMaterial color="#4e3d2d" roughness={0.95} />
      </InstancedProps>
      <lineSegments geometry={wires}>
        <lineBasicMaterial color="#2a2a2a" />
      </lineSegments>
    </group>
  );
}
