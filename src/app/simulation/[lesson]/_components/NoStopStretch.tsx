'use client';
import { useMemo } from 'react';
import type { RouteDef } from '@/lib/simLevels/types';
import type { RoadMap } from '../_lib/map/buildMap';
import { LANE_WIDTH } from '../_lib/map/geometry';
import { dashSpans } from '../_lib/map/kerbLines';
import { pointAlong, routePath } from '../_lib/map/route';

const WIDTH_M = 2.6;
const EDGE_M = 0.25;
const KERB_LINE_M = 0.2; // yellow line along the kerb (MNS marking)

/** A red stretch painted on the lane where the level forbids stopping, and the yellow kerb line of
 *  the real road: solid where stopping is forbidden, dashed where only a long stop is. */
export function NoStopStretch({
  map,
  route,
  fromM,
  toM,
  dashed,
  kerb = true,
}: {
  map: RoadMap;
  route: RouteDef;
  fromM: number;
  toM: number;
  dashed: boolean;
  kerb?: boolean; // false: a stretch the rules ban without a sign, no yellow line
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
      {(kerb ? dashSpans(length, dashed) : []).map(({ at, long }) => (
        <mesh
          key={at}
          position={[LANE_WIDTH / 2 - KERB_LINE_M, 0.015, at]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[KERB_LINE_M, long]} />
          <meshBasicMaterial color="#f2c200" />
        </mesh>
      ))}
    </group>
  );
}
