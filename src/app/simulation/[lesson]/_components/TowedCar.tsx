'use client';
import { useFrame } from '@react-three/fiber';
import { Suspense, useRef, type RefObject } from 'react';
import type { Group, Mesh } from 'three';
import { ConceptCar } from '@/components/scene/ConceptCar';
import type { Session } from '../_lib/session';

const TOW_GAP_M = 9; // centre to centre: two 4.4 m cars and a 4.5 m rope
const ROPE_Y = 0.5;

/** The broken-down car the player tows on a rope: it trails straight behind, hazards on. */
export function TowedCar({ sessionRef }: { sessionRef: RefObject<Session> }) {
  const car = useRef<Group>(null);
  const rope = useRef<Mesh>(null);
  const heading = useRef<number | null>(null);

  useFrame((_, delta) => {
    const { x, z, heading: lead } = sessionRef.current.car;
    // The towed car turns a little later than the one pulling it.
    const previous = heading.current ?? lead;
    const follow = previous + (lead - previous) * Math.min(1, delta * 2.5);
    heading.current = follow;
    const back = { x: -Math.sin(follow), z: Math.cos(follow) };
    car.current?.position.set(x + back.x * TOW_GAP_M, 0, z + back.z * TOW_GAP_M);
    car.current?.rotation.set(0, -follow, 0);
    rope.current?.position.set(x + back.x * (TOW_GAP_M / 2), ROPE_Y, z + back.z * (TOW_GAP_M / 2));
    rope.current?.rotation.set(0, -follow, 0);
  });

  return (
    <>
      <group ref={car}>
        <Suspense fallback={null}>
          <ConceptCar paint="#95a5a6" />
        </Suspense>
      </group>
      <mesh ref={rope}>
        <boxGeometry args={[0.05, 0.05, TOW_GAP_M - 4.4]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>
    </>
  );
}
