type BarrierLegProps = { x: number; z: number; height: number };

/** One white post of a road-works barrier on a black foot, reaching a little over `height`. */
export function BarrierLeg({ x, z, height }: BarrierLegProps) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2 + 0.1, 0]} castShadow>
        <boxGeometry args={[0.05, height + 0.2, 0.05]} />
        <meshStandardMaterial color="#e9e9e9" />
      </mesh>
      <mesh position={[0, 0.03, 0]} castShadow>
        <boxGeometry args={[0.08, 0.06, 0.6]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>
    </group>
  );
}
