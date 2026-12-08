'use client';
import { useFrame } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { MeshStandardMaterial } from 'three';
import { Terrain } from '@/components/scene/Terrain';
import { scrollSurface, useSurface } from '@/components/scene/useSurface';
import { BackdropProps } from './BackdropProps';
import type { BackdropControls } from './controls';

type BackdropWorldProps = { controlsRef: RefObject<BackdropControls> };

const LENGTH = 900;
const CENTRE_Z = -300;
const ROAD_TILE = 4; // metres of road per asphalt texture tile
const GRASS_TILE = 9;

/** Endless steppe road: textured asphalt, gravel shoulders and grassland scrolling under the car. */
export function BackdropWorld({ controlsRef }: BackdropWorldProps) {
  const asphalt = useSurface('asphalt', 2, LENGTH / ROAD_TILE);
  const gravel = useSurface('asphalt', 1, LENGTH / 2.5);
  const road = useRef<MeshStandardMaterial>(null);
  const shoulder = useRef<MeshStandardMaterial>(null);
  const grass = useRef<MeshStandardMaterial>(null);

  useFrame(() => {
    const travelled = controlsRef.current.distance;
    scrollSurface(road.current, travelled / ROAD_TILE);
    scrollSurface(shoulder.current, travelled / 2.5);
    scrollSurface(grass.current, travelled / GRASS_TILE);
  });

  return (
    <group>
      <Terrain width={1400} length={1800} centreZ={-700} materialRef={grass} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, CENTRE_Z]} receiveShadow>
        <planeGeometry args={[8.4, LENGTH]} />
        <meshStandardMaterial ref={road} {...asphalt} color="#9a9a9a" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, CENTRE_Z]} receiveShadow>
        <planeGeometry args={[12.8, LENGTH]} />
        <meshStandardMaterial ref={shoulder} {...gravel} color="#c4b393" />
      </mesh>
      {[-3.9, 3.9].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, CENTRE_Z]}>
          <planeGeometry args={[0.14, LENGTH]} />
          <meshStandardMaterial color="#e9e6dc" roughness={0.75} />
        </mesh>
      ))}
      <BackdropProps controlsRef={controlsRef} />
    </group>
  );
}
