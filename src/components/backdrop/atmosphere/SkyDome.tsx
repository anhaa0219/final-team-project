'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  BackSide,
  Color,
  ShaderMaterial,
  type Camera,
  type Mesh,
  type Scene,
  type Texture,
} from 'three';
import { atmosphere } from './atmosphere';
import { readyHdri, requestHdri } from './hdriCache';
import { SCENARIOS } from './scenarios';

const vertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    // Keep the dome inside the depth range so a short camera view (low quality) never clips
    // the sky; depth test and write are off, so this changes nothing else.
    gl_Position.z = 0.0;
  }
`;

// Two equirect photos cross-faded; towards the horizon they melt into the fog colour.
const fragmentShader = /* glsl */ `
  uniform sampler2D skyA;
  uniform sampler2D skyB;
  uniform float hasA;
  uniform float hasB;
  uniform float mixAB;
  uniform float brightness;
  uniform vec3 haze;
  varying vec3 vDirection;

  vec2 equirect(vec3 d) {
    return vec2(atan(d.z, d.x) * 0.1591549 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.3183099 + 0.5);
  }

  void main() {
    vec3 direction = normalize(vDirection);
    vec2 uv = equirect(direction);
    vec3 a = hasA > 0.5 ? texture2D(skyA, uv).rgb : haze;
    vec3 b = hasB > 0.5 ? texture2D(skyB, uv).rgb : a;
    vec3 sky = mix(a, b, mixAB) * brightness;
    float above = smoothstep(-0.01, 0.2, direction.y);
    gl_FragColor = vec4(mix(haze, sky, above), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

type SkyFrame = { material: ShaderMaterial; scene: Scene; camera: Camera; dome: Mesh | null };

/** Feeds the two HDRIs and the blend into the dome, and lights the scene with the closer one. */
function updateSky({ material, scene, camera, dome }: SkyFrame) {
  const current = SCENARIOS[atmosphere.current].hdri;
  const next = SCENARIOS[atmosphere.next].hdri;
  requestHdri(current);
  requestHdri(next);
  const [skyA, skyB] = [readyHdri(current), readyHdri(next)];
  const uniforms = material.uniforms;
  uniforms.skyA.value = skyA;
  uniforms.skyB.value = skyB;
  uniforms.hasA.value = skyA ? 1 : 0;
  uniforms.hasB.value = skyB ? 1 : 0;
  uniforms.mixAB.value = atmosphere.blend;
  uniforms.brightness.value = atmosphere.mood.light.sky;
  (uniforms.haze.value as Color).copy(atmosphere.mood.fog.color);

  const lighting: Texture | null = atmosphere.blend > 0.5 ? (skyB ?? skyA) : (skyA ?? skyB);
  if (lighting && scene.environment !== lighting) scene.environment = lighting;
  scene.environmentIntensity = atmosphere.mood.light.env;
  dome?.position.copy(camera.position);
}

/** Photographic sky that cross-fades between the scenarios' HDRIs and lights the scene with them. */
export function SkyDome() {
  const dome = useRef<Mesh>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        side: BackSide,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          skyA: { value: null },
          skyB: { value: null },
          hasA: { value: 0 },
          hasB: { value: 0 },
          mixAB: { value: 0 },
          brightness: { value: 1 },
          haze: { value: new Color() },
        },
      }),
    [],
  );

  useFrame(({ camera, scene }) => updateSky({ material, scene, camera, dome: dome.current }));

  return (
    <mesh ref={dome} material={material} renderOrder={-1000} frustumCulled={false}>
      <sphereGeometry args={[800, 48, 24]} />
    </mesh>
  );
}
