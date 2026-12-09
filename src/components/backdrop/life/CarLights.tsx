'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, CanvasTexture, SpriteMaterial, Vector3, type SpotLight } from 'three';
import { atmosphere } from '../atmosphere/atmosphere';

function glowMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.25, 'rgba(255,255,255,0.6)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(canvas);
}

type CarLightsProps = { beam?: boolean };
const SIDES = [-0.68, 0.68];
const aim = new Vector3();

/** Daytime running lights, full glow at night; the hero's beam lights the road ahead. */
function updateLights(head: SpriteMaterial, tail: SpriteMaterial, spot: SpotLight | null) {
  const night = atmosphere.mood.city.night;
  head.opacity = 0.15 + night * 0.85;
  tail.opacity = 0.2 + night * 0.7;
  if (!spot) return;
  spot.intensity = night * 60;
  spot.getWorldPosition(aim);
  spot.target.position.set(aim.x, 0, aim.z - 28);
  spot.target.updateMatrixWorld();
}

/** Headlights at the front (-z) and tail lights at the back of a car; brighter at night. */
export function CarLights({ beam = false }: CarLightsProps) {
  const spot = useRef<SpotLight>(null);
  const { head, tail } = useMemo(() => {
    const map = glowMap();
    const common = { map, blending: AdditiveBlending, depthWrite: false, transparent: true };
    return {
      head: new SpriteMaterial({ ...common, color: '#fff3dc' }),
      tail: new SpriteMaterial({ ...common, color: '#ff2a1a' }),
    };
  }, []);

  useFrame(() => updateLights(head, tail, spot.current));

  return (
    <group>
      {SIDES.map((x) => (
        <group key={x}>
          <sprite material={head} position={[x, 0.72, -2.25]} scale={0.9} />
          <sprite material={tail} position={[x, 0.85, 2.2]} scale={0.55} />
        </group>
      ))}
      {beam && (
        <spotLight
          ref={spot}
          position={[0, 0.8, -2]}
          angle={0.5}
          penumbra={0.6}
          distance={60}
          decay={1.2}
          color="#fff1d8"
        />
      )}
    </group>
  );
}
