'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import type { MeshStandardMaterial } from 'three';
import { FACE_ANGLE } from '@/lib/scene/signs';
import type { LevelCourse } from '../_lib/levelCourse';
import type { RoadMap } from '../_lib/map/buildMap';
import { lightPosts } from '../_lib/map/props';
import type { Session } from '../_lib/session';
import { lightFor } from '../_lib/traffic/lights';

const LAMPS = [
  { phase: 'red', color: '#ff2a1a', y: 0.36 },
  { phase: 'yellow', color: '#ffb000', y: 0 },
  { phase: 'green', color: '#22ff66', y: -0.36 },
] as const;

type JunctionLightsProps = { map: RoadMap; sessionRef: RefObject<Session<LevelCourse>> };

/** One light per approach, on its right-hand corner, showing the same phases the rules use. */
export function JunctionLights({ map, sessionRef }: JunctionLightsProps) {
  const posts = useMemo(() => lightPosts(map), [map]);
  const lamps = useRef<(MeshStandardMaterial | null)[]>([]);

  useFrame(() => {
    const { world } = sessionRef.current.course;
    posts.forEach((post, p) => {
      const phase = lightFor(world.level.light, post.dir, world.time);
      LAMPS.forEach((lamp, l) => {
        const material = lamps.current[p * LAMPS.length + l];
        if (material) material.emissiveIntensity = lamp.phase === phase ? 2.6 : 0.04;
      });
    });
  });

  return (
    <>
      {posts.map((post, p) => (
        <group key={p} position={[post.x, 0, post.z]} rotation-y={FACE_ANGLE[post.face]}>
          <mesh position={[0, 1.9, 0]} castShadow>
            <boxGeometry args={[0.16, 3.8, 0.16]} />
            <meshStandardMaterial color="#59606b" metalness={0.5} roughness={0.4} />
          </mesh>
          <group position={[0, 3.6, 0.2]}>
            <mesh>
              <boxGeometry args={[0.42, 1.15, 0.28]} />
              <meshStandardMaterial color="#1c1f24" roughness={0.6} />
            </mesh>
            {LAMPS.map((lamp, l) => (
              <mesh key={lamp.phase} position={[0, lamp.y, 0.13]} scale-z={0.5}>
                <sphereGeometry args={[0.13, 14, 10]} />
                <meshStandardMaterial
                  ref={(material) => {
                    lamps.current[p * LAMPS.length + l] = material;
                  }}
                  color="#222222"
                  emissive={lamp.color}
                  emissiveIntensity={0.04}
                />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </>
  );
}
