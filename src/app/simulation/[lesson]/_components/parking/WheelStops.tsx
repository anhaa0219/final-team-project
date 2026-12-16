'use client';
import { useLayoutEffect, useRef } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import type { Bay } from '@/lib/simLevels/parking/types';

const STOP = { width: 1.7, height: 0.11, depth: 0.16 };
const FROM_END_M = 0.35;

/** Low concrete blocks at the closed end of every bay. */
export function WheelStops({ bays }: { bays: Bay[] }) {
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const dummy = new Object3D();
    bays.forEach(({ x, z, heading, length }, i) => {
      const ahead = length / 2 - FROM_END_M;
      dummy.position.set(
        x + Math.sin(heading) * ahead,
        STOP.height / 2,
        z - Math.cos(heading) * ahead,
      );
      dummy.rotation.set(0, -heading, 0);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [bays]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, bays.length]} castShadow receiveShadow>
      <boxGeometry args={[STOP.width, STOP.height, STOP.depth]} />
      <meshStandardMaterial color="#b9bab5" roughness={0.95} />
    </instancedMesh>
  );
}
