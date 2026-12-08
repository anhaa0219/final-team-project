'use client';
import { useLayoutEffect, useRef } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import { LANE_WIDTH } from '../_lib/scenarios';

const DASH = 3;
const GAP = 6;

/** Dashed centre line (one instanced draw call) and solid edge lines. */
export function RoadMarkings({ length, centreZ }: { length: number; centreZ: number }) {
  const dashes = useRef<InstancedMesh>(null);
  const count = Math.floor(length / (DASH + GAP));

  useLayoutEffect(() => {
    const dummy = new Object3D();
    const start = centreZ + length / 2;
    for (let i = 0; i < count; i++) {
      dummy.position.set(0, 0.02, start - i * (DASH + GAP));
      dummy.updateMatrix();
      dashes.current?.setMatrixAt(i, dummy.matrix);
    }
    if (dashes.current) dashes.current.instanceMatrix.needsUpdate = true;
  }, [count, centreZ, length]);

  return (
    <group>
      <instancedMesh ref={dashes} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[0.15, 0.005, DASH]} />
        <meshStandardMaterial color="#e9e6dc" roughness={0.75} />
      </instancedMesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (LANE_WIDTH - 0.2), 0.02, centreZ]}
        >
          <planeGeometry args={[0.15, length]} />
          <meshStandardMaterial color="#e9e6dc" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}
