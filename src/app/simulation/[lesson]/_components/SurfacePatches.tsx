'use client';
import type { RoadMap, StripRect } from '../_lib/map/buildMap';

const COLOUR: Record<StripRect['kind'], string> = {
  shoulder: '#8e8a82', // gravel-grey shoulder
  bike: '#8c3f35', // red cycle lane
  parking: '#55575a', // darker parking bays
  dirt: '#7a5d3f', // unpaved road
  yard: '#6f6e6a', // concrete yard / filling-station apron
};

/** Coloured patches laid over the asphalt: shoulders, cycle lanes, parking strips, dirt roads. */
export function SurfacePatches({ map }: { map: RoadMap }) {
  return (
    <group>
      {map.strips.map((strip, i) => (
        <mesh
          key={i}
          position={[(strip.minX + strip.maxX) / 2, 0.009, (strip.minZ + strip.maxZ) / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[strip.maxX - strip.minX, strip.maxZ - strip.minZ]} />
          <meshStandardMaterial color={COLOUR[strip.kind]} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}
