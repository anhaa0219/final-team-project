'use client';
import { useFrame } from '@react-three/fiber';
import { Suspense, useMemo, useRef, type RefObject } from 'react';
import { CanvasTexture, type Group } from 'three';
import { ConceptCar } from '@/components/scene/ConceptCar';
import type { BackdropControls } from './controls';
import { CarLights } from './life/CarLights';

function blobTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(0,0,0,0.75)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(canvas);
}

type HeroCarProps = { color: string; controlsRef: RefObject<BackdropControls> };

/** Follows the pointer across the lanes, yaws and leans into the move, with a soft fake shadow. */
export function HeroCar({ color, controlsRef }: HeroCarProps) {
  const car = useRef<Group>(null);
  const body = useRef<Group>(null);
  const motion = useRef({ x: 1.9, heading: 0 });
  const speed = useRef(0);
  const shadow = useMemo(() => blobTexture(), []);

  useFrame(({ pointer, clock }, delta) => {
    controlsRef.current.speed +=
      (controlsRef.current.targetSpeed - controlsRef.current.speed) * Math.min(1, delta * 1.5);
    const c = controlsRef.current;
    speed.current = c.speed;
    controlsRef.current.distance += c.speed * Math.min(delta, 0.1);
    const m = motion.current;
    const previous = m.x;
    const target = c.isDragging ? m.x : Math.max(-2.2, Math.min(2.2, pointer.x * 3));
    m.x += (target - m.x) * Math.min(1, delta * 1.8);
    const sideways = (m.x - previous) / Math.max(delta, 0.001);
    m.heading += (sideways / Math.max(c.speed, 1) - m.heading) * Math.min(1, delta * 6);
    car.current?.position.set(m.x, 0, 0);
    car.current?.rotation.set(0, -m.heading, 0);
    const rumble = Math.sin(clock.elapsedTime * 23) * 0.004 * (c.speed / 24);
    body.current?.position.set(0, rumble, 0);
    body.current?.rotation.set(0, 0, -m.heading * 0.6);
  });

  return (
    <group ref={car}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[2.7, 5.4]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <group ref={body}>
        <Suspense fallback={null}>
          <ConceptCar paint={color} speedRef={speed} />
        </Suspense>
        <CarLights beam />
      </group>
    </group>
  );
}
