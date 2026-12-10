'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, Object3D, type InstancedMesh } from 'three';
import { cityBlocks } from '../_lib/map/blocks';
import type { RoadMap } from '../_lib/map/buildMap';

/** Plain buildings around the roads, one instanced mesh. */
export function CityBlocks({ map, seed }: { map: RoadMap; seed: number }) {
  const blocks = useMemo(() => cityBlocks(map, seed), [map, seed]);
  const mesh = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    const color = new Color();
    blocks.forEach((block, i) => {
      dummy.position.set(block.x, block.height / 2, block.z);
      dummy.scale.set(block.width, block.height, block.depth);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
      mesh.current?.setColorAt(i, color.set(block.color));
    });
    if (!mesh.current) return;
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [blocks]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, blocks.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}
