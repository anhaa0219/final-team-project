'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import type { Group } from 'three';
import {
  AXLE_Z,
  BOTTOM_BRACKET,
  CRANK_M,
  FRAME_TUBES,
  HIP,
  LEAN,
  makeCyclist,
  METAL,
  WHEEL_R,
} from '../_lib/bicycleShape';
import type { LevelCourse } from '../_lib/levelCourse';
import type { Session } from '../_lib/session';
import { BicycleTube } from './BicycleTube';
import { BicycleWheel } from './BicycleWheel';

const GEARING = 2.6; // wheel turns per crank turn

type BicycleProps = { sessionRef: RefObject<Session<LevelCourse>>; index: number };

/** A cyclist from the traffic simulation: wheels roll and the rider pedals with its speed. */
export function Bicycle({ sessionRef, index }: BicycleProps) {
  const rider = useMemo(() => makeCyclist(), []);
  const wheels = useRef<(Group | null)[]>([]);
  const crank = useRef<Group>(null);
  const pedalAngle = useRef(0);

  useFrame((_, delta) => {
    const agent = sessionRef.current.course.world.agents[index];
    if (!agent?.active) return;
    const roll = (agent.speed * delta) / WHEEL_R;
    for (const wheel of wheels.current) if (wheel) wheel.rotation.x -= roll;
    pedalAngle.current -= roll / GEARING;
    const angle = pedalAngle.current;
    if (crank.current) crank.current.rotation.x = angle;
    rider.legs.forEach((leg, side) => {
      const phase = Math.cos(angle + side * Math.PI); // +1: this foot on the pedal at the top
      leg.root.rotation.x = 1.33 + 0.25 * phase;
      leg.joint.rotation.x = -1.2 - 0.4 * phase;
    });
  });

  return (
    <group>
      {[AXLE_Z, -AXLE_Z].map((z, i) => (
        <BicycleWheel
          key={z}
          z={z}
          wheelRef={(wheel) => {
            wheels.current[i] = wheel;
          }}
        />
      ))}
      {FRAME_TUBES.map(([from, to], i) => (
        <BicycleTube key={i} from={from} to={to} />
      ))}
      <mesh position={[0, 1.05, -0.38]}>
        <boxGeometry args={[0.52, 0.03, 0.03]} />
        <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.89, 0.24]}>
        <boxGeometry args={[0.12, 0.05, 0.24]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <group ref={crank} position={[0, BOTTOM_BRACKET[0], BOTTOM_BRACKET[1]]}>
        <mesh position={[0.06, 0, 0]}>
          <boxGeometry args={[0.02, 2 * CRANK_M, 0.03]} />
          <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
      <group position={[0, HIP.y, HIP.z]} rotation-x={LEAN}>
        <primitive object={rider.group} />
      </group>
    </group>
  );
}
