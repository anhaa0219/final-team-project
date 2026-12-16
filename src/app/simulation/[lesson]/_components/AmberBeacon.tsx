'use client';
import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { Group, MeshStandardMaterial } from 'three';
import type { LevelCourse } from '../_lib/levelCourse';
import type { Session } from '../_lib/session';

const TURNS_PER_S = 1.5; // a rotating amber lamp sweeps past about one and a half times a second
const AMBER = '#ffa000';

type AmberBeaconProps = {
  sessionRef: RefObject<Session<LevelCourse>>;
  position: [number, number, number];
};

/** A yellow rotating roof beacon (road works, slow vehicle): a mirror sweeps inside the dome. */
export function AmberBeacon({ sessionRef, position }: AmberBeaconProps) {
  const mirror = useRef<Group>(null);
  const dome = useRef<MeshStandardMaterial>(null);

  useFrame(() => {
    const angle = sessionRef.current.course.world.time * TURNS_PER_S * Math.PI * 2;
    if (mirror.current) mirror.current.rotation.y = angle;
    // Brightest when the beam points back down the road (+z), where the other drivers are.
    if (dome.current) dome.current.emissiveIntensity = 0.3 + 2.7 * Math.max(0, Math.cos(angle));
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.13, 0.14, 0.05, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.16, 12]} />
        <meshStandardMaterial
          ref={dome}
          color={AMBER}
          emissive={AMBER}
          emissiveIntensity={0.3}
          transparent
          opacity={0.85}
          toneMapped={false}
        />
      </mesh>
      <group ref={mirror} position={[0, 0.13, 0]}>
        <mesh position={[0, 0, 0.04]}>
          <boxGeometry args={[0.12, 0.08, 0.01]} />
          <meshBasicMaterial color="#fff1b0" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
