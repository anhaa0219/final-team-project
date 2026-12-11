import { MeshStandardMaterial } from 'three';
import {
  HIP_POSITION,
  SEAT_X,
  SHOULDER_HALF_WIDTH,
  SHOULDER_HEIGHT,
  SHOULDER_Z,
} from '../_lib/carLayout';

// Seen from outside (chase view): a seated driver in a race suit and helmet. Same car frame as
// the cockpit; the arms and hands are drawn by DriverArms / RealCar.
const SUIT = new MeshStandardMaterial({ color: '#27313f', roughness: 0.85 });
const HELMET = new MeshStandardMaterial({ color: '#eceff2', roughness: 0.28, metalness: 0.1 });
const VISOR = new MeshStandardMaterial({ color: '#0a0e13', roughness: 0.05, metalness: 0.7 });

const HIPS = HIP_POSITION;
const TORSO_LEAN = Math.atan2(SHOULDER_Z - HIPS[2], SHOULDER_HEIGHT - HIPS[1]);
const TORSO_CENTRE: [number, number, number] = [
  0,
  (HIPS[1] + SHOULDER_HEIGHT) / 2,
  (HIPS[2] + SHOULDER_Z) / 2,
];
const HEAD: [number, number, number] = [0, SHOULDER_HEIGHT + 0.15, SHOULDER_Z + 0.02];
const VISOR_ARC = 1.9;

export function DriverBody() {
  return (
    <group position={[SEAT_X, 0, 0]}>
      <mesh
        position={TORSO_CENTRE}
        rotation={[TORSO_LEAN, 0, 0]}
        scale={[1.25, 1, 0.85]}
        material={SUIT}
        castShadow
      >
        <capsuleGeometry args={[0.15, 0.16, 6, 16]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * SHOULDER_HALF_WIDTH, SHOULDER_HEIGHT, SHOULDER_Z]}
          material={SUIT}
        >
          <sphereGeometry args={[0.075, 14, 10]} />
        </mesh>
      ))}
      <mesh position={[0, SHOULDER_HEIGHT + 0.04, SHOULDER_Z + 0.01]} material={SUIT}>
        <cylinderGeometry args={[0.055, 0.07, 0.08, 14]} />
      </mesh>
      <group position={HEAD}>
        <mesh scale={[0.95, 1.02, 1.1]} material={HELMET} castShadow>
          <sphereGeometry args={[0.125, 28, 20]} />
        </mesh>
        {/* dark visor wrapping the front of the helmet (front = -z) */}
        <mesh scale={[0.97, 1.04, 1.12]} material={VISOR}>
          <sphereGeometry
            args={[0.126, 28, 12, (3 * Math.PI) / 2 - VISOR_ARC / 2, VISOR_ARC, 1.2, 0.55]}
          />
        </mesh>
      </group>
    </group>
  );
}
