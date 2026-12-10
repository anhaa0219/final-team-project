'use client';
import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { Group } from 'three';
import type { Scenario } from '../_lib/scenarios';
import type { ScenarioCourse } from '../_lib/scenarioCourse';
import type { Session } from '../_lib/session';
import { pedestrianPosition } from '../_lib/world';

/** Low-poly person walking across the zebra crossing (+x direction), legs swinging. */
type PedestrianProps = { sessionRef: RefObject<Session<ScenarioCourse>>; scenario: Scenario };

export function Pedestrian({ sessionRef, scenario }: PedestrianProps) {
  const body = useRef<Group>(null);
  const legs = useRef<(Group | null)[]>([]);

  useFrame(() => {
    const { course, time } = sessionRef.current;
    const memo = course.memo();
    const position = pedestrianPosition(scenario, memo.eventStart, time);
    body.current?.position.set(position.x, 0, position.z);
    const walking = memo.eventStart !== null;
    const swing = walking ? Math.sin(time * 7) * 0.45 : 0;
    legs.current.forEach((leg, i) => leg?.rotation.set(0, 0, i === 0 ? swing : -swing));
  });

  return (
    <group ref={body} rotation={[0, -Math.PI / 2, 0]}>
      {[-0.1, 0.1].map((z, i) => (
        <group
          key={z}
          position={[0, 0.9, z]}
          ref={(leg) => {
            legs.current[i] = leg;
          }}
        >
          <mesh position={[0, -0.45, 0]} castShadow>
            <boxGeometry args={[0.14, 0.9, 0.14]} />
            <meshLambertMaterial color="#2c3e50" flatShading />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[0.28, 0.7, 0.45]} />
        <meshLambertMaterial color="#e67e22" flatShading />
      </mesh>
      <mesh position={[0, 1.75, 0]} castShadow>
        <icosahedronGeometry args={[0.15, 0]} />
        <meshLambertMaterial color="#d7a77a" flatShading />
      </mesh>
    </group>
  );
}
