'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D, Shape, Vector2, type InstancedMesh } from 'three';
import { laneArrows } from '../_lib/map/arrows';
import type { RoadMap } from '../_lib/map/buildMap';
import { yieldTeeth } from '../_lib/map/markings';
import { LaneArrow } from './LaneArrow';

// Tip towards the approaching driver: shape −y becomes +z (behind the stop line) once laid flat.
const TOOTH = new Shape([new Vector2(-0.3, 0.35), new Vector2(0.3, 0.35), new Vector2(0, -0.35)]);

/** Lane arrows and give-way teeth (MNS 4759 1.18 and 1.13). */
export function RoadPaint({ map }: { map: RoadMap }) {
  const arrows = useMemo(() => laneArrows(map), [map]);
  const teeth = useMemo(() => yieldTeeth(map), [map]);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    teeth.forEach((tooth, i) => {
      dummy.position.set(tooth.x, 0.021, tooth.z);
      dummy.rotation.set(-Math.PI / 2, -tooth.heading, 0, 'YXZ');
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [teeth]);

  return (
    <>
      {arrows.map((arrow, i) => (
        <LaneArrow key={i} arrow={arrow} />
      ))}
      <instancedMesh ref={mesh} args={[undefined, undefined, teeth.length]}>
        <shapeGeometry args={[TOOTH]} />
        <meshStandardMaterial color="#f2f2ee" roughness={0.8} />
      </instancedMesh>
    </>
  );
}
