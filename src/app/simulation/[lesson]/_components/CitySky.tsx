'use client';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { holdScenario } from '@/components/backdrop/atmosphere/atmosphere';
import { SCENARIOS } from '@/components/backdrop/atmosphere/scenarios';
import { SkyDome } from '@/components/backdrop/atmosphere/SkyDome';

// Daylight moods only (spring morning, summer noon): no night or snow while learning to drive.
const DAY_MOODS = [0, 1];

/** The home page's photographic city sky, held on one daytime mood for the whole lesson. */
export function CitySky({ lessonNumber }: { lessonNumber: number }) {
  const index = DAY_MOODS[lessonNumber % DAY_MOODS.length];
  const { fog, hemi, light } = SCENARIOS[index].mood;

  useLayoutEffect(() => holdScenario(index), [index]);
  useFrame(({ gl }) => {
    gl.toneMappingExposure = light.exposure;
  });

  return (
    <>
      <SkyDome />
      <fog attach="fog" args={[fog.color, fog.near, fog.far]} />
      <hemisphereLight args={[hemi.sky, hemi.ground, hemi.intensity * 0.6]} />
    </>
  );
}
