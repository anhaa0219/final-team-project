'use client';
import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import { Vector3, type PerspectiveCamera as ThreeCamera } from 'three';
import type { Session } from '../_lib/session';

const DISTANCE = 6.4;
const HEIGHT = 1.9;

/** Third-person camera that trails the car; the mouse swings it around the car. */
export function ChaseCamera({ sessionRef }: { sessionRef: RefObject<Session> }) {
  const camera = useRef<ThreeCamera>(null);
  const goal = useMemo(() => new Vector3(), []);
  const focus = useMemo(() => new Vector3(), []);
  const orbit = useRef(0);

  useFrame(({ pointer }, delta) => {
    const view = camera.current;
    if (!view) return;
    const { x, z, heading } = sessionRef.current.car;
    orbit.current += (-pointer.x * Math.PI * 0.9 - orbit.current) * Math.min(1, delta * 3);
    const angle = heading - orbit.current;
    // heading 0 faces -z, so "behind the car" is +z rotated by the heading
    goal.set(
      x - Math.sin(angle) * DISTANCE,
      HEIGHT + pointer.y * 1.4,
      z + Math.cos(angle) * DISTANCE,
    );
    if (view.position.lengthSq() === 0) view.position.copy(goal);
    view.position.lerp(goal, Math.min(1, delta * 4));
    view.lookAt(focus.set(x + Math.sin(heading) * 2, 0.9, z - Math.cos(heading) * 2));
  });

  return <PerspectiveCamera ref={camera} makeDefault fov={55} near={0.1} far={1500} />;
}
