'use client';
import { PerspectiveCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import { Vector3, type PerspectiveCamera as ThreeCamera } from 'three';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import type { Room } from '../_lib/course';
import { fitFov } from '../_lib/fitFov';
import type { Session } from '../_lib/session';

const CHASE_FOV = 55;
const STRAIGHT = { x: 0, y: 0 };
// Where the camera sits behind the car and what it looks at (metres). Small phone screens sit a
// little higher and look further down the road, so the lane ahead is not hidden behind the roof.
const DESKTOP_RIG = { distance: 6.4, height: 1.9, lookAhead: 2, lookHeight: 0.9 };
const PHONE_RIG = { distance: 6, height: 2.9, lookAhead: 6, lookHeight: 0.4 };

const WALL_GAP_M = 0.6;
const RISE = 0.4; // climbs this much for every metre a wall takes from its distance

/** Between walls the camera comes closer and looks down from higher, never through the wall. */
function stayIn(room: Room, car: { x: number; z: number }, goal: Vector3) {
  const { minX, maxX, minZ, maxZ, height } = room;
  if (car.x < minX || car.x > maxX || car.z < minZ || car.z > maxZ) return;
  const x = Math.max(minX + WALL_GAP_M, Math.min(maxX - WALL_GAP_M, goal.x));
  const z = Math.max(minZ + WALL_GAP_M, Math.min(maxZ - WALL_GAP_M, goal.z));
  const lost = Math.hypot(goal.x - x, goal.z - z);
  goal.set(x, Math.min(height - 0.3, goal.y + lost * RISE), z);
}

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
    const { car, course } = sessionRef.current;
    const { x, z, heading } = car;
    orbit.current += (-look.x * Math.PI * 0.9 - orbit.current) * Math.min(1, delta * 3);
    const angle = heading - orbit.current;
    // heading 0 faces -z, so "behind the car" is +z rotated by the heading
    goal.set(
      x - Math.sin(angle) * rig.distance,
      rig.height + look.y * 1.4,
      z + Math.cos(angle) * rig.distance,
    );
    if (course.room) stayIn(course.room, car, goal);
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
