import { FRAME_PAINT, type FramePoint } from '../_lib/bicycleShape';

/** One frame tube of the bicycle, a thin cylinder between two points of its side plane. */
export function BicycleTube({ from, to }: { from: FramePoint; to: FramePoint }) {
  const dy = to[0] - from[0];
  const dz = to[1] - from[1];
  return (
    <mesh
      position={[0, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2]}
      rotation-x={Math.atan2(dz, dy)}
      castShadow
    >
      <cylinderGeometry args={[0.022, 0.022, Math.hypot(dy, dz), 6]} />
      <meshStandardMaterial color={FRAME_PAINT} roughness={0.4} metalness={0.3} />
    </mesh>
  );
}
