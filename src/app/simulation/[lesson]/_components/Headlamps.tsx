'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import type { SpotLight } from 'three';
import type { Session } from '../_lib/session';

const INTENSITY = { off: 0, low: 60, high: 160 } as const;
const REACH_M = { off: 0, low: 45, high: 110 } as const;

/** The player's headlights: dipped or high beam, following the cabin switch. */
export function Headlamps({ sessionRef }: { sessionRef: RefObject<Session> }) {
  const lamp = useRef<SpotLight>(null);

  useEffect(() => {
    const spot = lamp.current;
    if (!spot) return;
    spot.target.position.set(0, 0, -30);
    spot.add(spot.target);
  }, []);

  useFrame(() => {
    const spot = lamp.current;
    if (!spot) return;
    const { lights } = sessionRef.current.cabin;
    spot.intensity = INTENSITY[lights];
    spot.distance = REACH_M[lights];
    spot.target.position.set(0, lights === 'high' ? 0.5 : -0.6, -30);
  });

  return (
    <spotLight
      ref={lamp}
      position={[0, 0.8, -2.3]}
      angle={0.5}
      penumbra={0.6}
      decay={1}
      color="#fff6dc"
      intensity={0}
    />
  );
}
