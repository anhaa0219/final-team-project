'use client';
import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { MeshBasicMaterial } from 'three';
import type { LevelCourse } from '../_lib/levelCourse';
import type { LightPost } from '../_lib/map/props';
import type { Session } from '../_lib/session';
import { arrowFor } from '../_lib/traffic/lights';

const LIT = '#22ff66';
const DARK = '#0f2a17';

/** The extra section beside a light head: a green arrow lit while the main light is red. */
export function ArrowLamp({
  post,
  turn,
  sessionRef,
}: {
  post: LightPost;
  turn: 'left' | 'right';
  sessionRef: RefObject<Session<LevelCourse>>;
}) {
  const parts = useRef<(MeshBasicMaterial | null)[]>([]);
  useFrame(() => {
    const { world } = sessionRef.current.course;
    const isLit = arrowFor(world.level.light, post.dir, world.time) !== null;
    for (const material of parts.current) material?.color.set(isLit ? LIT : DARK);
  });
  const side = turn === 'right' ? 1 : -1;
  return (
    <group position={[side * 0.42, -0.4, 0]}>
      <mesh>
        <boxGeometry args={[0.36, 0.4, 0.24]} />
        <meshStandardMaterial color="#16181b" roughness={0.5} />
      </mesh>
      <group position={[0, 0, 0.125]} scale-x={side}>
        <mesh position={[-0.03, 0, 0]}>
          <planeGeometry args={[0.14, 0.05]} />
          <meshBasicMaterial
            ref={(material) => {
              parts.current[0] = material;
            }}
            color={DARK}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.07, 0, 0]} rotation-z={-Math.PI / 2}>
          <circleGeometry args={[0.07, 3]} />
          <meshBasicMaterial
            ref={(material) => {
              parts.current[1] = material;
            }}
            color={DARK}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
