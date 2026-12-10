'use client';
import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { MeshLambertMaterial } from 'three';
import { SIDEWALK_X } from '../_lib/cityStretch';
import type { Scenario } from '../_lib/scenarios';
import type { ScenarioCourse } from '../_lib/scenarioCourse';
import type { Session } from '../_lib/session';
import { lightPhase, type LightPhase } from '../_lib/world';

const LAMPS: { phase: LightPhase; color: string; y: number }[] = [
  { phase: 'red', color: '#ff2a1a', y: 0.5 },
  { phase: 'yellow', color: '#ffb300', y: 0 },
  { phase: 'green', color: '#1aff5a', y: -0.5 },
];

type TrafficLightProps = {
  sessionRef: RefObject<Session<ScenarioCourse>>;
  scenario: Scenario;
  z: number;
};

export function TrafficLight({ sessionRef, scenario, z }: TrafficLightProps) {
  const materials = useRef<(MeshLambertMaterial | null)[]>([]);

  useFrame(() => {
    const { course, time } = sessionRef.current;
    const memo = course.memo();
    const phase = lightPhase(scenario, memo.eventStart, time);
    LAMPS.forEach((lamp, i) => {
      const material = materials.current[i];
      if (material) material.emissiveIntensity = lamp.phase === phase ? 3 : 0.02;
    });
  });

  return (
    <group position={[SIDEWALK_X, 0, z]}>
      <mesh position={[0, 1.7, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 3.4, 8]} />
        <meshLambertMaterial color="#2b2f33" />
      </mesh>
      <group position={[0, 4, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.45, 1.5, 0.35]} />
          <meshLambertMaterial color="#15181b" />
        </mesh>
        {LAMPS.map((lamp, i) => (
          <mesh key={lamp.phase} position={[0, lamp.y, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.04, 16]} />
            <meshLambertMaterial
              ref={(material) => {
                materials.current[i] = material;
              }}
              color={lamp.color}
              emissive={lamp.color}
              emissiveIntensity={0.02}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
