'use client';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Fog, type DirectionalLight, type HemisphereLight, type WebGLRenderer } from 'three';
import { atmosphere, holdScenario, type LiveMood } from './atmosphere';
import { SCENARIOS } from './scenarios';

const DEG = Math.PI / 180;
const SHADOW_FOCUS_Z = -25;
const SHADOW_SPAN = 70;

type Rig = { sun: DirectionalLight | null; hemi: HemisphereLight | null; fog: Fog };

/** Points the sun and tints the sky light, fog and exposure to the blended mood. */
function applyMood(mood: LiveMood, { sun, hemi, fog }: Rig, gl: WebGLRenderer) {
  const elevation = mood.sun.elevation * DEG;
  const azimuth = mood.sun.azimuth * DEG;
  if (sun) {
    // Shadows cover the stretch of street around and ahead of the car.
    sun.target.position.set(0, 0, SHADOW_FOCUS_Z);
    sun.target.updateMatrixWorld();
    sun.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * 120,
      Math.sin(elevation) * 120,
      SHADOW_FOCUS_Z - Math.cos(azimuth) * Math.cos(elevation) * 120,
    );
    sun.color.copy(mood.sun.color);
    sun.intensity = mood.sun.intensity;
  }
  if (hemi) {
    hemi.color.copy(mood.hemi.sky);
    hemi.groundColor.copy(mood.hemi.ground);
    hemi.intensity = mood.hemi.intensity;
  }
  fog.color.copy(mood.fog.color);
  fog.near = mood.fog.near;
  fog.far = mood.fog.far;
  gl.toneMappingExposure = mood.light.exposure;
}

// The home city stays on one sunny summer day; the season and weather never change.
const HOME_SCENARIO = SCENARIOS.findIndex(({ key }) => key === 'summer-noon');

/** Lights the home scene for its one fixed mood. */
export function SceneLighting() {
  const sun = useRef<DirectionalLight>(null);
  const hemi = useRef<HemisphereLight>(null);
  const fog = useMemo(() => new Fog('#c9d3dc', 60, 330), []);

  useLayoutEffect(() => holdScenario(HOME_SCENARIO), []);

  // Negative priority: runs before every other frame callback, so they read this frame's mood.
  useFrame(({ gl }) => {
    applyMood(atmosphere.mood, { sun: sun.current, hemi: hemi.current, fog }, gl);
  }, -1);

  return (
    <>
      <primitive object={fog} attach="fog" />
      <directionalLight
        ref={sun}
        intensity={2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
        shadow-camera-left={-SHADOW_SPAN}
        shadow-camera-right={SHADOW_SPAN}
        shadow-camera-top={SHADOW_SPAN}
        shadow-camera-bottom={-SHADOW_SPAN}
        shadow-camera-near={1}
        shadow-camera-far={320}
      />
      <hemisphereLight ref={hemi} intensity={0.4} />
    </>
  );
}
