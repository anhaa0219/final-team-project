'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import { BufferAttribute, BufferGeometry, type LineBasicMaterial, type LineSegments } from 'three';
import { atmosphere } from '../atmosphere/atmosphere';
import { seeded } from '../city/cityPlan';
import type { BackdropControls } from '../controls';

const DROPS = 2600;
const BOX = { width: 46, height: 22, depth: 70 };
const FALL = 26; // m/s
const STREAK = 0.55; // metres per drop

type RainFrame = {
  drops: Float32Array; // x, y, z per drop, relative to the camera's x
  geometry: BufferGeometry;
  lines: LineSegments | null;
  material: LineBasicMaterial | null;
  step: number;
  drift: number; // m/s the world slides toward the camera
  cameraX: number;
};

/** Moves every drop down (and toward the camera) and writes them out as slanted streaks. */
function stepRain({ drops, geometry, lines, material, step, drift, cameraX }: RainFrame) {
  const amount = atmosphere.mood.fx.rain;
  if (!lines || !material) return;
  lines.visible = amount > 0.02;
  if (!lines.visible) return;
  material.opacity = 0.32 * amount;
  const slant = drift / FALL;
  const positions = geometry.getAttribute('position') as BufferAttribute;
  for (let i = 0; i < DROPS; i++) {
    let y = drops[i * 3 + 1] - FALL * step;
    let z = drops[i * 3 + 2] + drift * step;
    if (y < 0) y += BOX.height;
    if (z > 15) z -= BOX.depth;
    drops[i * 3 + 1] = y;
    drops[i * 3 + 2] = z;
    const x = drops[i * 3] + cameraX;
    positions.setXYZ(i * 2, x, y, z);
    positions.setXYZ(i * 2 + 1, x, y + STREAK, z - STREAK * slant);
  }
  positions.needsUpdate = true;
}

/** Thin falling streaks in a box around the camera, slanted by the car's speed. */
export function Rain({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const lines = useRef<LineSegments>(null);
  const material = useRef<LineBasicMaterial>(null);
  const { geometry, drops } = useMemo(() => {
    const random = seeded(11);
    const drops = Float32Array.from({ length: DROPS * 3 }, (_, i) => {
      if (i % 3 === 0) return (random() - 0.5) * BOX.width;
      if (i % 3 === 1) return random() * BOX.height;
      return -random() * BOX.depth + 15;
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(DROPS * 6), 3));
    return { geometry, drops };
  }, []);

  useFrame(({ camera }, delta) =>
    stepRain({
      drops,
      geometry,
      lines: lines.current,
      material: material.current,
      step: Math.min(delta, 0.1),
      drift: controlsRef.current.speed * 0.9,
      cameraX: camera.position.x,
    }),
  );

  return (
    <lineSegments ref={lines} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial ref={material} color="#cfd8e3" transparent depthWrite={false} />
    </lineSegments>
  );
}
