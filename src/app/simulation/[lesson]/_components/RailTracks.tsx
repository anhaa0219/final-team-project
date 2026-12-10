'use client';
import { useMemo } from 'react';
import type { RoadMap } from '../_lib/map/buildMap';
import { cellCentre, TILE } from '../_lib/map/geometry';

const GAUGE_M = 1.52; // Russian gauge, as on the Trans-Mongolian line
const SLEEPER_EVERY_M = 0.8;
const RAIL_Y = 0.04;

/** Rails and sleepers along every rail tile (and through the crossing it meets). */
export function RailTracks({ map }: { map: RoadMap }) {
  const runs = useMemo(
    () =>
      map.tiles.flatMap((tile) =>
        tile.kind === 'road' && tile.rail ? [{ ...cellCentre(tile.at), axis: tile.axis }] : [],
      ),
    [map],
  );
  const sleepers = Array.from(
    { length: Math.floor(TILE / SLEEPER_EVERY_M) },
    (_, i) => -TILE / 2 + (i + 0.5) * SLEEPER_EVERY_M,
  );

  return (
    <>
      {runs.map(({ x, z, axis }) => (
        <group
          key={`${x},${z}`}
          position={[x, 0, z]}
          rotation={[0, axis === 'ew' ? Math.PI / 2 : 0, 0]}
        >
          {[-GAUGE_M / 2, GAUGE_M / 2].map((offset) => (
            <mesh key={offset} position={[offset, RAIL_Y, 0]}>
              <boxGeometry args={[0.08, 0.06, TILE]} />
              <meshStandardMaterial color="#8c8c8c" metalness={0.8} roughness={0.35} />
            </mesh>
          ))}
          {sleepers.map((along) => (
            <mesh key={along} position={[0, 0.012, along]}>
              <boxGeometry args={[2.5, 0.02, 0.22]} />
              <meshStandardMaterial color="#4a3b2c" />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}
