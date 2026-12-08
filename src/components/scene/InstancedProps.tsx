'use client';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Object3D, type InstancedMesh } from 'three';

export type Placement = { x: number; y: number; z: number; scale?: number; turn?: number };

/** Static instanced mesh: many copies, one draw call. */
export function InstancedProps({ items, children }: { items: Placement[]; children: ReactNode }) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    items.forEach((item, i) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(0, item.turn ?? 0, 0);
      dummy.scale.setScalar(item.scale ?? 1);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    if (mesh.current) {
      mesh.current.instanceMatrix.needsUpdate = true;
      mesh.current.computeBoundingSphere();
    }
  }, [items]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      {children}
    </instancedMesh>
  );
}
