'use client';
import { useCanvasTexture } from '../_hooks/useCanvasTexture';

type RoadSignProps = {
  position: [number, number, number];
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
};

/** A sign on a pole, facing the approaching driver (+z side). Keep `draw` stable (module-level or memoised). */
export function RoadSign({ position, draw }: RoadSignProps) {
  const face = useCanvasTexture(draw);
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 2.4, 8]} />
        <meshLambertMaterial color="#9aa0a6" />
      </mesh>
      <mesh position={[0, 2.5, 0.05]}>
        <planeGeometry args={[0.8, 0.8]} />
        <meshLambertMaterial map={face} transparent alphaTest={0.5} />
      </mesh>
    </group>
  );
}
