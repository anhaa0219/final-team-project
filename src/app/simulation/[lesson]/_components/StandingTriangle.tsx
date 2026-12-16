'use client';
import { useMemo } from 'react';
import { makeWarningTriangle } from '@/lib/scene/props';

const SCALE = 1.3; // same size as the player's own triangle

type StandingTriangleProps = {
  behindM: number | undefined; // metres behind the vehicle's centre; nothing drawn when absent
};

/**
 * A warning triangle standing behind a broken-down road user, facing the traffic behind it.
 * Placed inside the vehicle's own group (which faces -z), so +z is behind it.
 */
export function StandingTriangle({ behindM }: StandingTriangleProps) {
  const triangle = useMemo(() => makeWarningTriangle(), []);
  if (behindM === undefined) return null;
  return <primitive object={triangle} position={[0, 0, behindM]} scale={SCALE} />;
}
