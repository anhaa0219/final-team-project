'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import type { RoadMap } from '../_lib/map/buildMap';
import { kerbSegments } from '../_lib/map/kerbs';

const HEIGHT_M = 0.15;
const WIDTH_M = 0.25;

/** Grey kerb stones along every asphalt edge, one instanced mesh. */
export function Kerbs({ map }: { map: RoadMap }) {
  const segments = useMemo(() => kerbSegments(map), [map]);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    segments.forEach((s, i) => {
      const length = Math.hypot(s.x2 - s.x1, s.z2 - s.z1);
      dummy.position.set((s.x1 + s.x2) / 2, HEIGHT_M / 2, (s.z1 + s.z2) / 2);
      dummy.rotation.set(0, -Math.atan2(s.z2 - s.z1, s.x2 - s.x1), 0);
      dummy.scale.set(length, HEIGHT_M, WIDTH_M);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [segments]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, segments.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#b9b6ae" roughness={0.85} />
    </instancedMesh>
  );
}
