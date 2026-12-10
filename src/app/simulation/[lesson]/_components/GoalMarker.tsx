'use client';
import { useMemo } from 'react';
import type { RouteDef, StopGoal } from '@/lib/simLevels/types';
import type { RoadMap } from '../_lib/map/buildMap';
import { pointAlong, routePath } from '../_lib/map/route';

const BOX_LENGTH_M = 6;
const BOX_WIDTH_M = 2.6;

/** A green box painted on the lane where the level asks the driver to stop. */
export function GoalMarker({
  map,
  route,
  goal,
}: {
  map: RoadMap;
  route: RouteDef;
  goal: StopGoal;
}) {
  const spot = useMemo(
    () => pointAlong(routePath(map, route), goal.atM - BOX_LENGTH_M / 2),
    [map, route, goal],
  );
  return (
    <group position={[spot.x, 0.02, spot.z]} rotation={[0, -spot.heading, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BOX_WIDTH_M, BOX_LENGTH_M]} />
        <meshBasicMaterial color="#2ecc71" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.01, -BOX_LENGTH_M / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BOX_WIDTH_M, 0.25]} />
        <meshBasicMaterial color="#27ae60" />
      </mesh>
    </group>
  );
}
