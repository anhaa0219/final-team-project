'use client';
import { DECK_DEPTH_M, DECK_REACH_M, type Overpass } from '../_lib/map/overpasses';

const CLEARANCE_M = 5.5; // from the road to the underside of the deck
const DECK_M = 1.2;
const RAIL_M = 1;
const PILLAR_M = 1.2;
const PAVEMENT_M = 2.6; // pillars stand on the pavement, this far past the road edge
const ABUTMENT_M = 4;

/** A concrete bridge deck across the road, on two pillars, ending in abutments on either side. */
export function OverpassDeck({ overpass }: { overpass: Overpass }) {
  const { centre, axis, halfWidth } = overpass;
  const span = halfWidth + DECK_REACH_M;
  const deckY = CLEARANCE_M + DECK_M / 2;
  return (
    <group position={[centre.x, 0, centre.z]} rotation={[0, axis === 'ns' ? 0 : Math.PI / 2, 0]}>
      <mesh position={[0, deckY, 0]} castShadow>
        <boxGeometry args={[2 * span, DECK_M, DECK_DEPTH_M]} />
        <meshStandardMaterial color="#8d8a84" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[0, CLEARANCE_M + DECK_M + RAIL_M / 2, (side * (DECK_DEPTH_M - 0.3)) / 2]}
          >
            <boxGeometry args={[2 * span, RAIL_M, 0.3]} />
            <meshStandardMaterial color="#9aa0a6" />
          </mesh>
          <mesh position={[side * (halfWidth + PAVEMENT_M), CLEARANCE_M / 2, 0]} castShadow>
            <boxGeometry args={[PILLAR_M, CLEARANCE_M, DECK_DEPTH_M * 0.6]} />
            <meshStandardMaterial color="#77736c" />
          </mesh>
          <mesh position={[side * (span - ABUTMENT_M / 2), CLEARANCE_M / 2, 0]}>
            <boxGeometry args={[ABUTMENT_M, CLEARANCE_M, DECK_DEPTH_M]} />
            <meshStandardMaterial color="#6f6b64" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
