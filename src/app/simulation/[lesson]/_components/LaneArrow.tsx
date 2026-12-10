'use client';
import { useCanvasTexture } from '../_hooks/useCanvasTexture';
import { arrowArt } from '../_lib/arrowArt';
import type { LaneArrow as Arrow } from '../_lib/map/arrows';

/** One painted lane arrow, 1.5 m wide and 5 m long, lying on the asphalt. */
export function LaneArrow({ arrow }: { arrow: Arrow }) {
  const texture = useCanvasTexture(arrowArt(arrow.turns));
  return (
    <group position={[arrow.x, 0.022, arrow.z]} rotation-y={-arrow.heading}>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.5, 5]} />
        <meshStandardMaterial map={texture} transparent depthWrite={false} roughness={0.8} />
      </mesh>
    </group>
  );
}
