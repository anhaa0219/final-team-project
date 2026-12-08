'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import { terrainHeight } from '@/components/scene/Terrain';
import type { BackdropControls } from './controls';

export const LOOP = 260;
export type Spot = { x: number; z: number; scale: number; turn: number };

/** Random spots on both sides of the road, outside `minX`. Deterministic for a given seed. */
export function scatterSpots(count: number, seed: number, minX: number, spread: number): Spot[] {
  let value = seed;
  const random = () => (value = (value * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({
    x: (random() < 0.5 ? -1 : 1) * (minX + random() * spread),
    z: -random() * LOOP,
    scale: 0.6 + random() * 0.9,
    turn: random() * Math.PI * 2,
  }));
}

type ScrollingInstancesProps = {
  spots: Spot[];
  lift: number;
  controlsRef: RefObject<BackdropControls>;
  onGround?: boolean;
  children: ReactNode;
};

/** One draw call for many copies; each frame they slide toward the camera and wrap around. */
export function ScrollingInstances({
  spots,
  lift,
  controlsRef,
  onGround = false,
  children,
}: ScrollingInstancesProps) {
  const mesh = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);

  useFrame(() => {
    if (!mesh.current) return;
    spots.forEach((spot, i) => {
      const z = ((((spot.z + controlsRef.current.distance) % LOOP) + LOOP) % LOOP) - LOOP + 30;
      const ground = onGround ? terrainHeight(spot.x, z, 9) : 0;
      dummy.position.set(spot.x, ground + lift * spot.scale, z);
      dummy.rotation.set(0, spot.turn, 0);
      dummy.scale.setScalar(spot.scale);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, spots.length]} frustumCulled={false}>
      {children}
    </instancedMesh>
  );
}
