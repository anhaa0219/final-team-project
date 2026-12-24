'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { AdditiveBlending, type Group, type SpotLight } from 'three';
import {
  BEAM_ANGLE,
  beamIntensity,
  beamTexture,
  glowTexture,
  LAMP,
} from '@/components/scene/headBeam';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import type { Session } from '../_lib/session';

const STRENGTH = { off: 0, low: 200, high: 170 } as const;
const REACH_M = { off: 0, low: 75, high: 170 } as const;
const GLOW_M = 0.8;

type LampProps = { sessionRef: RefObject<Session>; x: number; share: number };

/** One spotlight throwing the lens's picture, `share` of the car's light. */
function Lamp({ sessionRef, x, share }: LampProps) {
  const lamp = useRef<SpotLight>(null);

  useEffect(() => {
    const spot = lamp.current;
    if (!spot) return;
    spot.target.position.set(0, 0, -30); // level: the picture's middle is the horizon
    spot.add(spot.target);
  }, []);

  useFrame(() => {
    const spot = lamp.current;
    if (!spot) return;
    const { lights } = sessionRef.current.cabin;
    spot.map = beamTexture(lights === 'high' ? 'high' : 'low');
    spot.intensity = beamIntensity(STRENGTH[lights] * share);
    spot.distance = REACH_M[lights];
  });

  return (
    <spotLight
      ref={lamp}
      position={[x, LAMP.y, LAMP.z]}
      angle={BEAM_ANGLE}
      penumbra={0.3}
      decay={0}
      intensity={0}
    />
  );
}

/**
 * The player's headlights: dipped or high beam, following the cabin switch. Computers get one
 * light per lamp, so two beams show on a wall close by; phones draw both as one in the middle.
 */
export function Headlamps({ sessionRef }: { sessionRef: RefObject<Session> }) {
  const glow = useRef<Group>(null);
  const { isMobile } = useMobileViewport();
  const places = isMobile ? [0] : [-LAMP.x, LAMP.x];
  const glowMap = useMemo(() => glowTexture(), []);

  useEffect(() => {
    beamTexture('high'); // drawn while the level loads, so the first switch does not stutter
  }, []);

  useFrame(() => {
    if (glow.current) glow.current.visible = sessionRef.current.cabin.lights !== 'off';
  });

  return (
    <>
      {places.map((x) => (
        <Lamp key={x} {...{ sessionRef, x }} share={1 / places.length} />
      ))}
      <group ref={glow}>
        {[-LAMP.x, LAMP.x].map((x) => (
          <sprite key={x} position={[x, LAMP.y, LAMP.z]} scale={GLOW_M}>
            <spriteMaterial
              map={glowMap}
              blending={AdditiveBlending}
              depthWrite={false}
              transparent
            />
          </sprite>
        ))}
      </group>
    </>
  );
}
