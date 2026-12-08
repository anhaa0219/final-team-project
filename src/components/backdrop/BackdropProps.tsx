'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { Ger } from '@/components/scene/Ger';
import { terrainHeight } from '@/components/scene/Terrain';
import type { BackdropControls } from './controls';
import { LOOP, ScrollingInstances, scatterSpots, type Spot } from './ScrollingInstances';

type PropsProps = { controlsRef: RefObject<BackdropControls> };

const wrap = (z: number) => (((z % LOOP) + LOOP) % LOOP) - LOOP + 30;

function ScrollingGer({ spot, controlsRef }: { spot: Spot } & PropsProps) {
  const ger = useRef<Group>(null);
  useFrame(() => {
    const z = wrap(spot.z + controlsRef.current.distance);
    ger.current?.position.set(spot.x, terrainHeight(spot.x, z, 9), z);
  });
  return (
    <group ref={ger}>
      <Ger position={[0, 0, 0]} turn={spot.turn} />
    </group>
  );
}

/** Lane dashes, delineator posts, power poles, rocks, birches and gers streaming past. */
export function BackdropProps({ controlsRef }: PropsProps) {
  const dashes = useMemo(
    () => Array.from({ length: 29 }, (_, i) => ({ x: 0, z: -i * 9, scale: 1, turn: 0 })),
    [],
  );
  const posts = useMemo(
    () =>
      Array.from({ length: 21 }, (_, i) => ({
        x: i % 2 ? 5.6 : -5.6,
        z: -i * 12.5,
        scale: 1,
        turn: 0,
      })),
    [],
  );
  const poles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => ({ x: -10.5, z: -i * 45, scale: 1, turn: 0 })),
    [],
  );
  const rocks = useMemo(() => scatterSpots(110, 17, 8, 90), []);
  const birches = useMemo(() => scatterSpots(26, 41, 22, 70), []);
  const gers = useMemo(() => scatterSpots(3, 29, 30, 50), []);

  return (
    <group>
      <ScrollingInstances spots={dashes} lift={0.022} controlsRef={controlsRef}>
        <boxGeometry args={[0.14, 0.01, 3.2]} />
        <meshStandardMaterial color="#e9e6dc" roughness={0.75} />
      </ScrollingInstances>
      <ScrollingInstances spots={posts} lift={0.5} controlsRef={controlsRef}>
        <boxGeometry args={[0.12, 1, 0.12]} />
        <meshStandardMaterial color="#f1f1ee" roughness={0.6} />
      </ScrollingInstances>
      <ScrollingInstances spots={posts} lift={0.82} controlsRef={controlsRef}>
        <boxGeometry args={[0.13, 0.16, 0.13]} />
        <meshStandardMaterial color="#151515" roughness={0.6} />
      </ScrollingInstances>
      <ScrollingInstances spots={poles} lift={4} controlsRef={controlsRef} onGround>
        <cylinderGeometry args={[0.11, 0.15, 8, 8]} />
        <meshStandardMaterial color="#5e4a37" roughness={0.95} />
      </ScrollingInstances>
      <ScrollingInstances spots={poles} lift={7.6} controlsRef={controlsRef} onGround>
        <boxGeometry args={[2, 0.12, 0.12]} />
        <meshStandardMaterial color="#4e3d2d" roughness={0.95} />
      </ScrollingInstances>
      <ScrollingInstances spots={rocks} lift={0.1} controlsRef={controlsRef} onGround>
        <dodecahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color="#8d867a" roughness={0.95} flatShading />
      </ScrollingInstances>
      <ScrollingInstances spots={birches} lift={2.2} controlsRef={controlsRef} onGround>
        <cylinderGeometry args={[0.09, 0.14, 4.4, 6]} />
        <meshStandardMaterial color="#d9d4c8" roughness={0.8} />
      </ScrollingInstances>
      <ScrollingInstances spots={birches} lift={4.6} controlsRef={controlsRef} onGround>
        <icosahedronGeometry args={[1.9, 1]} />
        <meshStandardMaterial color="#5f7a3a" roughness={0.9} flatShading />
      </ScrollingInstances>
      {gers.map((spot, i) => (
        <ScrollingGer key={i} spot={spot} controlsRef={controlsRef} />
      ))}
    </group>
  );
}
