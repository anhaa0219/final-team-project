'use client';
import { PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import { Vector3, type PerspectiveCamera as ThreeCamera } from 'three';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { fitFov } from '../_lib/fitFov';
import type { Session } from '../_lib/session';

const CHASE_FOV = 55;
const STRAIGHT = { x: 0, y: 0 };
// Where the camera sits behind the car and what it looks at (metres). Small phone screens sit a
// little higher and look further down the road, so the lane ahead is not hidden behind the roof.
const DESKTOP_RIG = { distance: 6.4, height: 1.9, lookAhead: 2, lookHeight: 0.9 };
const PHONE_RIG = { distance: 6, height: 2.9, lookAhead: 6, lookHeight: 0.4 };

/**
 * Third-person camera that trails the car; the mouse swings it around the car. Phones keep it
 * behind the car: a thumb that lands on the road would leave it swung round.
 */
export function ChaseCamera({ sessionRef }: { sessionRef: RefObject<Session> }) {
  const camera = useRef<ThreeCamera>(null);
  const goal = useMemo(() => new Vector3(), []);
  const focus = useMemo(() => new Vector3(), []);
  const orbit = useRef(0);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const { isMobile } = useMobileViewport();
  const rig = isMobile ? PHONE_RIG : DESKTOP_RIG;

  useFrame(({ pointer }, delta) => {
    const view = camera.current;
    if (!view) return;
    const look = isMobile ? STRAIGHT : pointer;
    const { x, z, heading } = sessionRef.current.car;
    orbit.current += (-look.x * Math.PI * 0.9 - orbit.current) * Math.min(1, delta * 3);
    const angle = heading - orbit.current;
    // heading 0 faces -z, so "behind the car" is +z rotated by the heading
    goal.set(
      x - Math.sin(angle) * rig.distance,
      rig.height + look.y * 1.4,
      z + Math.cos(angle) * rig.distance,
    );
    if (view.position.lengthSq() === 0) view.position.copy(goal);
    view.position.lerp(goal, Math.min(1, delta * 4));
    view.lookAt(
      focus.set(
        x + Math.sin(heading) * rig.lookAhead,
        rig.lookHeight,
        z - Math.cos(heading) * rig.lookAhead,
      ),
    );
  });

  return (
    <PerspectiveCamera
      ref={camera}
      makeDefault
      fov={fitFov(CHASE_FOV, aspect)}
      near={0.1}
      far={1500}
    />
  );
}
