'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, type RefObject } from 'react';
import { Vector3, type PerspectiveCamera } from 'three';
import { atmosphere } from './atmosphere/atmosphere';
import { routeState } from './city/routeState';
import { MAX_SPEED, type BackdropControls } from './controls';

const IDLE_AFTER_MS = 4000;

/**
 * Chase camera orbiting the car. Drag sets the angle; after a few idle seconds it drifts to the
 * current scenario's angle, so each mood gets its own shot (and turns to face the square).
 */
export function CameraRig({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const goal = useMemo(() => new Vector3(), []);
  const focus = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);

  useFrame(({ camera, pointer }, delta) => {
    const c = controlsRef.current;
    if (!c.isDragging && performance.now() - c.lastInteraction > IDLE_AFTER_MS) {
      // Passing Sükhbaatar Square, the camera swings round to show it off on the right.
      const goalOrbit =
        atmosphere.mood.city.orbit * (1 - routeState.focus) - 1.05 * routeState.focus;
      controlsRef.current.orbit += (goalOrbit - c.orbit) * Math.min(1, delta * 0.4);
      controlsRef.current.lift -= c.lift * Math.min(1, delta * 0.6);
    }
    const distance = 10.5 + (c.speed / MAX_SPEED) * 2.5;
    const height = 3.1 + c.lift + pointer.y * 0.6 + routeState.focus * 6; // rise over the square
    goal.set(Math.sin(c.orbit) * distance, height, Math.cos(c.orbit) * distance);
    camera.position.lerp(goal, Math.min(1, delta * 3));
    // Passing the square, the view pans off the car towards it (and the palace beyond).
    const pan = routeState.focus * 0.24;
    focus.set(0, 0.9, -1.5).lerp(look.set(routeState.squareX, 14, routeState.squareZ), pan);
    camera.lookAt(focus);
    const perspective = camera as PerspectiveCamera;
    const fov = 42 + (c.speed / MAX_SPEED) * 14;
    if (Math.abs(perspective.fov - fov) > 0.05) {
      perspective.fov += (fov - perspective.fov) * Math.min(1, delta * 2);
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}
