import type { Group } from 'three';
import { METAL, WHEEL_R } from '../_lib/bicycleShape';

type BicycleWheelProps = { z: number; wheelRef: (wheel: Group | null) => void };

/** A bicycle wheel: tyre ring and three spokes, rolled by its parent through `wheelRef`. */
export function BicycleWheel({ z, wheelRef }: BicycleWheelProps) {
  return (
    <group position={[0, WHEEL_R, z]} ref={wheelRef}>
      <mesh rotation-y={Math.PI / 2} castShadow>
        <torusGeometry args={[WHEEL_R - 0.02, 0.025, 6, 20]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.9} />
      </mesh>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((angle) => (
        <mesh key={angle} rotation-x={angle}>
          <boxGeometry args={[0.01, 2 * WHEEL_R - 0.06, 0.01]} />
          <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}
