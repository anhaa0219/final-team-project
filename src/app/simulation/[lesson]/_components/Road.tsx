'use client';
import { useSurface } from '@/components/scene/useSurface';
import { LANE_WIDTH, type Scenario } from '../_lib/scenarios';
import { ZEBRA_DEPTH } from '../_lib/world';
import { RoadMarkings } from './RoadMarkings';

const EXTRA = 120; // road continues past start and finish so the horizon looks natural

export function Road({ scenario }: { scenario: Scenario }) {
  const length = scenario.roadLength + EXTRA * 2;
  const centreZ = -scenario.roadLength / 2;
  const hasLine = scenario.template !== 'speed-limit' && scenario.template !== 'oncoming';
  const asphalt = useSurface('asphalt', 2, length / 4);
  const gravel = useSurface('asphalt', 1, length / 2.5);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, centreZ]} receiveShadow>
        <planeGeometry args={[LANE_WIDTH * 2 + 1, length]} />
        <meshStandardMaterial {...asphalt} color="#9a9a9a" />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (LANE_WIDTH + 1.6), 0.005, centreZ]}
          receiveShadow
        >
          <planeGeometry args={[2.2, length]} />
          <meshStandardMaterial {...gravel} color="#c4b393" />
        </mesh>
      ))}
      <RoadMarkings length={length} centreZ={centreZ} />
      {hasLine && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LANE_WIDTH / 2, 0.02, scenario.lineZ]}>
          <planeGeometry args={[LANE_WIDTH, 0.4]} />
          <meshLambertMaterial color="#f4f4f4" />
        </mesh>
      )}
      {scenario.template === 'pedestrian' &&
        Array.from({ length: 8 }, (_, i) => (
          <mesh
            key={i}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[-LANE_WIDTH + 0.45 + i * 0.9, 0.02, scenario.lineZ - 1 - ZEBRA_DEPTH / 2]}
          >
            <planeGeometry args={[0.5, ZEBRA_DEPTH]} />
            <meshLambertMaterial color="#f4f4f4" />
          </mesh>
        ))}
      <FinishGate z={-scenario.roadLength} />
    </group>
  );
}

function FinishGate({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      {[-LANE_WIDTH - 0.8, LANE_WIDTH + 0.8].map((x) => (
        <mesh key={x} position={[x, 2.5, 0]} castShadow>
          <boxGeometry args={[0.3, 5, 0.3]} />
          <meshLambertMaterial color="#e5e5e5" />
        </mesh>
      ))}
      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[LANE_WIDTH * 2 + 1.9, 0.8, 0.2]} />
        <meshLambertMaterial color="#1f8f4e" />
      </mesh>
    </group>
  );
}
