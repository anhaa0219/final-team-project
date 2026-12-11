import { MeshStandardMaterial } from 'three';
import type { CarLayout } from '../_lib/carLayout';

// Seen from outside (chase view): a seated driver in a race suit and helmet. Same car frame as
// the cockpit; the arms and hands are drawn by DriverArms / RealCar.
const SUIT = new MeshStandardMaterial({ color: '#27313f', roughness: 0.85 });
const HELMET = new MeshStandardMaterial({ color: '#eceff2', roughness: 0.28, metalness: 0.1 });
const VISOR = new MeshStandardMaterial({ color: '#0a0e13', roughness: 0.05, metalness: 0.7 });

const VISOR_ARC = 1.9;

/** Torso and head from where this car seats its driver. */
function bodyOf({ hip, shoulderHeight, shoulderZ }: CarLayout) {
  return {
    torsoLean: Math.atan2(shoulderZ - hip[2], shoulderHeight - hip[1]),
    torsoCentre: [0, (hip[1] + shoulderHeight) / 2, (hip[2] + shoulderZ) / 2] as const,
    head: [0, shoulderHeight + 0.15, shoulderZ + 0.02] as const,
  };
}

export function DriverBody({ layout }: { layout: CarLayout }) {
  const { seatX, shoulderHalfWidth, shoulderHeight, shoulderZ } = layout;
  const { torsoLean, torsoCentre, head } = bodyOf(layout);
  return (
    <group position={[seatX, 0, 0]}>
      <mesh
        position={torsoCentre}
        rotation={[torsoLean, 0, 0]}
        scale={[1.25, 1, 0.85]}
        material={SUIT}
        castShadow
      >
        <capsuleGeometry args={[0.15, 0.16, 6, 16]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * shoulderHalfWidth, shoulderHeight, shoulderZ]}
          material={SUIT}
        >
          <sphereGeometry args={[0.075, 14, 10]} />
        </mesh>
      ))}
      <mesh position={[0, shoulderHeight + 0.04, shoulderZ + 0.01]} material={SUIT}>
        <cylinderGeometry args={[0.055, 0.07, 0.08, 14]} />
      </mesh>
      <group position={head}>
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
