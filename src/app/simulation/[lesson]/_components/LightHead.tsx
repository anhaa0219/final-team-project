'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import type { MeshStandardMaterial } from 'three';
import { FACE_ANGLE } from '@/lib/scene/signs';
import { makeCountdown } from '../_lib/countdownArt';
import type { LevelCourse } from '../_lib/levelCourse';
import { axisOf } from '../_lib/map/geometry';
import type { LightPost } from '../_lib/map/props';
import type { Session } from '../_lib/session';
import { lightFor, lightRemaining } from '../_lib/traffic/lights';
import { ArrowLamp } from './ArrowLamp';

const LAMPS = [
  { phase: 'red', color: '#ff2a1a', y: 0.4 },
  { phase: 'yellow', color: '#ffb000', y: 0 },
  { phase: 'green', color: '#22ff66', y: -0.4 },
] as const;
const POLE_M = 3.2;

type LightHeadProps = {
  post: LightPost;
  arrow?: 'left' | 'right'; // extra arrow section on north–south heads
  sessionRef: RefObject<Session<LevelCourse>>;
};

/**
 * A Mongolian-style traffic light: black body with hooded lamps on a white-edged back plate and
 * an LED countdown of the seconds left in the current colour.
 */
export function LightHead({ post, arrow, sessionRef }: LightHeadProps) {
  const lamps = useRef<(MeshStandardMaterial | null)[]>([]);
  const countdown = useMemo(() => makeCountdown(), []);
  useEffect(() => () => countdown.texture.dispose(), [countdown]);

  useFrame(() => {
    const { world } = sessionRef.current.course;
    const def = world.level.light;
    if (!def) return;
    if (def.flashing) {
      // Unregulated junction: only the yellow lamp blinks, once a second, and no countdown.
      const isLit = world.time % 1 < 0.5;
      LAMPS.forEach((lamp, i) => {
        const material = lamps.current[i];
        if (material) material.emissiveIntensity = lamp.phase === 'yellow' && isLit ? 3 : 0.05;
      });
      countdown.show(null, '#ffffff');
      return;
    }
    const phase = lightFor(def, post.dir, world.time);
    LAMPS.forEach((lamp, i) => {
      const material = lamps.current[i];
      if (material) material.emissiveIntensity = lamp.phase === phase ? 3 : 0.05;
    });
    const color = LAMPS.find((lamp) => lamp.phase === phase)?.color ?? '#ffffff';
    countdown.show(lightRemaining(def, post.dir, world.time), color);
  });

  const top = post.near ? POLE_M : POLE_M + 1.2;
  return (
    <group position={[post.x, 0, post.z]} rotation-y={FACE_ANGLE[post.face]}>
      <mesh position={[0, top / 2, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, top, 10]} />
        <meshStandardMaterial color="#3d4248" metalness={0.6} roughness={0.4} />
      </mesh>
      <group position={[0, top + 0.1, 0.18]}>
        <mesh position={[0, 0, -0.16]}>
          <boxGeometry args={[0.72, 1.5, 0.02]} />
          <meshStandardMaterial color="#f2f2f2" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0, -0.145]}>
          <boxGeometry args={[0.62, 1.4, 0.02]} />
          <meshStandardMaterial color="#111214" roughness={0.6} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.36, 1.22, 0.26]} />
          <meshStandardMaterial color="#16181b" roughness={0.5} />
        </mesh>
        {LAMPS.map((lamp, i) => (
          <group key={lamp.phase} position={[0, lamp.y, 0.13]}>
            <mesh scale-z={0.45}>
              <sphereGeometry args={[0.13, 16, 12]} />
              <meshStandardMaterial
                ref={(material) => {
                  lamps.current[i] = material;
                }}
                color="#1a1a1a"
                emissive={lamp.color}
                emissiveIntensity={0.05}
              />
            </mesh>
            <mesh position={[0, 0.1, 0.1]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.16, 0.16, 0.22, 16, 1, true, -Math.PI / 2, Math.PI]} />
              <meshStandardMaterial color="#16181b" side={2} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.95, 0.02]}>
          <boxGeometry args={[0.42, 0.32, 0.12]} />
          <meshStandardMaterial color="#0b0b0c" />
        </mesh>
        <mesh position={[0, -0.95, 0.085]}>
          <planeGeometry args={[0.38, 0.28]} />
          <meshBasicMaterial map={countdown.texture} toneMapped={false} />
        </mesh>
        {arrow && axisOf(post.dir) === 'ns' && (
          <ArrowLamp post={post} turn={arrow} sessionRef={sessionRef} />
        )}
      </group>
    </group>
  );
}
