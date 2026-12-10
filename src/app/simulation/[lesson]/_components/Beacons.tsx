'use client';
import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { Mesh } from 'three';
import type { LevelCourse } from '../_lib/levelCourse';
import type { Session } from '../_lib/session';

const ROOF_Y = 1.55;

/** Red and blue roof beacons of an emergency vehicle, flashing in turn. */
export function Beacons({ sessionRef }: { sessionRef: RefObject<Session<LevelCourse>> }) {
  const red = useRef<Mesh>(null);
  const blue = useRef<Mesh>(null);

  useFrame(() => {
    const isRed = Math.floor(sessionRef.current.course.world.time * 4) % 2 === 0;
    if (red.current) red.current.visible = isRed;
    if (blue.current) blue.current.visible = !isRed;
  });

  return (
    <group position={[0, ROOF_Y, 0.2]}>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[1.2, 0.1, 0.3]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh ref={red} position={[-0.35, 0.04, 0]}>
        <boxGeometry args={[0.45, 0.14, 0.26]} />
        <meshBasicMaterial color="#ff2a2a" toneMapped={false} />
      </mesh>
      <mesh ref={blue} position={[0.35, 0.04, 0]}>
        <boxGeometry args={[0.45, 0.14, 0.26]} />
        <meshBasicMaterial color="#2a6bff" toneMapped={false} />
      </mesh>
    </group>
  );
}
