'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  type Points,
  type PointsMaterial,
} from 'three';
import { atmosphere } from '../atmosphere/atmosphere';
import { seeded } from '../city/cityPlan';
import type { BackdropControls } from '../controls';

const FLAKES = 3200;
const BOX = { width: 50, height: 20, depth: 80 };

function flakeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const context = canvas.getContext('2d');
  if (context) {
    const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.45, 'rgba(255,255,255,0.75)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, 32, 32);
  }
  return new CanvasTexture(canvas);
}

type Field = {
  flakes: Float32Array;
  phases: Float32Array;
  geometry: BufferGeometry;
  map: CanvasTexture;
};
type SnowFrame = {
  field: Field;
  points: Points | null;
  material: PointsMaterial | null;
  step: number;
  drift: number;
  time: number;
  cameraX: number;
};

/** Lets every flake fall at its own pace with a little sideways sway. */
function stepSnow({ field, points, material, step, drift, time, cameraX }: SnowFrame) {
  const amount = atmosphere.mood.fx.snow;
  if (!points || !material) return;
  points.visible = amount > 0.02;
  if (!points.visible) return;
  material.opacity = amount;
  const { flakes, phases, geometry } = field;
  const positions = geometry.getAttribute('position') as BufferAttribute;
  for (let i = 0; i < FLAKES; i++) {
    let y = flakes[i * 3 + 1] - (1.1 + (i % 5) * 0.18) * step;
    let z = flakes[i * 3 + 2] + drift * step;
    if (y < 0) y += BOX.height;
    if (z > 15) z -= BOX.depth;
    flakes[i * 3 + 1] = y;
    flakes[i * 3 + 2] = z;
    const sway = Math.sin(time * 0.9 + phases[i]) * 0.6;
    positions.setXYZ(i, flakes[i * 3] + cameraX + sway, y, z);
  }
  positions.needsUpdate = true;
}

/** Soft round flakes drifting and swaying down around the camera. */
export function Snow({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const points = useRef<Points>(null);
  const material = useRef<PointsMaterial>(null);
  const field = useMemo<Field>(() => {
    const random = seeded(23);
    const flakes = new Float32Array(FLAKES * 3);
    const phases = new Float32Array(FLAKES);
    for (let i = 0; i < FLAKES; i++) {
      flakes.set(
        [(random() - 0.5) * BOX.width, random() * BOX.height, -random() * BOX.depth + 15],
        i * 3,
      );
      phases[i] = random() * Math.PI * 2;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(FLAKES * 3), 3));
    return { flakes, phases, geometry, map: flakeTexture() };
  }, []);

  useFrame(({ camera, clock }, delta) =>
    stepSnow({
      field,
      points: points.current,
      material: material.current,
      step: Math.min(delta, 0.1),
      drift: controlsRef.current.speed * 0.8,
      time: clock.elapsedTime,
      cameraX: camera.position.x,
    }),
  );

  return (
    <points ref={points} geometry={field.geometry} frustumCulled={false}>
      <pointsMaterial
        ref={material}
        map={field.map}
        size={0.07}
        transparent
        depthWrite={false}
        color="#ffffff"
      />
    </points>
  );
}
