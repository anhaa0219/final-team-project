'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import type { RoadMap } from '../_lib/map/buildMap';
import { markingRects } from '../_lib/map/markings';

/** All road paint in one instanced mesh: lane lines, stop lines, zebra stripes. */
export function MapMarkings({ map }: { map: RoadMap }) {
  const rects = useMemo(() => markingRects(map), [map]);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    rects.forEach((rect, i) => {
      dummy.position.set(rect.x, 0.02, rect.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(rect.sx, rect.sz, 1);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [rects]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, rects.length]} receiveShadow>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial color="#f2f2ee" roughness={0.8} />
    </instancedMesh>
  );
}
