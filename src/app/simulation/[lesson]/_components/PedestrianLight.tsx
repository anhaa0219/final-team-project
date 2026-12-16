'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import type { MeshBasicMaterial } from 'three';
import { FACE_ANGLE } from '@/lib/scene/signs';
import { useCanvasTexture } from '../_hooks/useCanvasTexture';
import { makeCountdown } from '../_lib/countdownArt';
import type { LevelCourse } from '../_lib/levelCourse';
import type { WalkerPost } from '../_lib/map/props';
import type { Session } from '../_lib/session';
import { lightRemaining, walkersMayCross } from '../_lib/traffic/lights';
import { drawStanding, drawWalking } from '../_lib/walkerArt';

type PedestrianLightProps = { post: WalkerPost; sessionRef: RefObject<Session<LevelCourse>> };

/** Red standing / green walking person with a countdown while walkers may cross. */
export function PedestrianLight({ post, sessionRef }: PedestrianLightProps) {
  const standing = useCanvasTexture(drawStanding, 128);
  const walking = useCanvasTexture(drawWalking, 128);
  const countdown = useMemo(() => makeCountdown(), []);
  useEffect(() => () => countdown.texture.dispose(), [countdown]);
  const red = useRef<MeshBasicMaterial>(null);
  const green = useRef<MeshBasicMaterial>(null);

  useFrame(() => {
    const { world } = sessionRef.current.course;
    const def = world.level.light;
    if (!def) return;
    const mayCross = walkersMayCross(def, post.axis, world.time);
    const isDark = def.flashing === true; // flashing yellow for cars: the walker light is off
    if (red.current) red.current.color.setScalar(mayCross || isDark ? 0.12 : 1);
    if (green.current) green.current.color.setScalar(mayCross && !isDark ? 1 : 0.12);
    const remaining = mayCross && !isDark ? lightRemaining(def, post.walks, world.time) : null;
    countdown.show(remaining, '#22ff66');
  });

  return (
    <group position={[post.x, 0, post.z]} rotation-y={FACE_ANGLE[post.face]}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 2.8, 8]} />
        <meshStandardMaterial color="#3d4248" metalness={0.6} roughness={0.4} />
      </mesh>
      <group position={[0, 2.55, 0.14]}>
        <mesh>
          <boxGeometry args={[0.34, 0.98, 0.2]} />
          <meshStandardMaterial color="#16181b" />
        </mesh>
        <mesh position={[0, 0.25, 0.101]}>
          <planeGeometry args={[0.28, 0.28]} />
          <meshBasicMaterial ref={red} map={standing} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.07, 0.101]}>
          <planeGeometry args={[0.28, 0.28]} />
          <meshBasicMaterial ref={green} map={walking} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.36, 0.101]}>
          <planeGeometry args={[0.28, 0.2]} />
          <meshBasicMaterial map={countdown.texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
