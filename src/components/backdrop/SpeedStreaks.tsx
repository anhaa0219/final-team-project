'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import type { BufferAttribute, Points } from 'three';
import type { BackdropControls } from './controls';

const COUNT = 220;
const DEPTH = 120;

/** Dust specks drifting past close to the ground — sells the speed for almost no cost. */
export function SpeedStreaks({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const points = useRef<Points>(null);
  const positions = useMemo(() => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const array = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      array[i * 3] = (random() - 0.5) * 40;
      array[i * 3 + 1] = random() * 3;
      array[i * 3 + 2] = -random() * DEPTH + 20;
    }
    return array;
  }, []);

  useFrame((_, delta) => {
    const attribute = points.current?.geometry.getAttribute('position') as
      BufferAttribute | undefined;
    if (!attribute) return;
    const step = controlsRef.current.speed * 1.2 * Math.min(delta, 0.1);
    for (let i = 0; i < COUNT; i++) {
      const z = attribute.getZ(i) + step;
      attribute.setZ(i, z > 20 ? z - DEPTH : z);
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffe3bf" size={0.06} transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}
