'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import type { Bay } from '@/lib/simLevels/parking/types';
import { bayLines } from '../../_lib/parking/bayLines';

const PAINT_Y = 0.021; // just above the road's own markings

/** White lines between the parking spaces, one instanced mesh. */
export function BayLines({ bays, boxed = false }: { bays: Bay[]; boxed?: boolean }) {
  const lines = useMemo(() => bayLines(bays, boxed), [bays, boxed]);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const dummy = new Object3D();
    dummy.rotation.order = 'YXZ'; // turn on the ground first, then lie flat
    lines.forEach(({ x, z, heading, width, length }, i) => {
      dummy.position.set(x, PAINT_Y, z);
      dummy.rotation.set(-Math.PI / 2, -heading, 0);
      dummy.scale.set(width, length, 1);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [lines]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, lines.length]} receiveShadow>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial color="#f2f2ee" roughness={0.8} />
    </instancedMesh>
  );
}
