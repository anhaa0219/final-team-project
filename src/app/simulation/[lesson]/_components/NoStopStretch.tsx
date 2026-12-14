'use client';
import { useMemo } from 'react';
import type { RouteDef } from '@/lib/simLevels/types';
import type { RoadMap } from '../_lib/map/buildMap';
import { pointAlong, routePath } from '../_lib/map/route';

const WIDTH_M = 2.6;
const EDGE_M = 0.25;

/** A red stretch painted on the lane where the level forbids stopping. */
export function NoStopStretch({
  map,
  route,
  fromM,
  toM,
}: {
  map: RoadMap;
  route: RouteDef;
  fromM: number;
  toM: number;
}) {
  const spot = useMemo(
    () => pointAlong(routePath(map, route), (fromM + toM) / 2),
    [map, route, fromM, toM],
  );
  const length = toM - fromM;
  return (
    <group position={[spot.x, 0.02, spot.z]} rotation={[0, -spot.heading, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WIDTH_M, length]} />
        <meshBasicMaterial color="#e74c3c" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[(side * (WIDTH_M - EDGE_M)) / 2, 0.01, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[EDGE_M, length]} />
          <meshBasicMaterial color="#c0392b" />
        </mesh>
      ))}
    </group>
  );
}
