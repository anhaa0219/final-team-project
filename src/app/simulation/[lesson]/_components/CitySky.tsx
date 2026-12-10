'use client';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect } from 'react';
import { holdScenario } from '@/components/backdrop/atmosphere/atmosphere';
import { SCENARIOS } from '@/components/backdrop/atmosphere/scenarios';
import { SkyDome } from '@/components/backdrop/atmosphere/SkyDome';

// Daylight moods (spring morning, summer noon); night levels use the autumn night.
const DAY_MOODS = [0, 1];
const NIGHT_MOOD = 3;

/** The home page's photographic city sky, held on one mood for the whole lesson. */
export function CitySky({ seed, night = false }: { seed: number; night?: boolean }) {
  const index = night ? NIGHT_MOOD : DAY_MOODS[seed % DAY_MOODS.length];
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
