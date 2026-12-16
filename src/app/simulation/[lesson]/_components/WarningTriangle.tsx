'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { makeWarningTriangle } from '@/lib/scene/props';
import type { LevelCourse } from '../_lib/levelCourse';
import { pointAlong } from '../_lib/map/route';
import type { Session } from '../_lib/session';
import { HALF_LENGTH } from '../_lib/traffic/driver';

const SCALE = 1.3; // a little over life size so it reads in the mirrors

type WarningTriangleProps = {
  sessionRef: RefObject<Session<LevelCourse>>;
  distanceM: number; // how far behind the car's rear it stands
};

/**
 * The red warning triangle, put out with T: it stands `distanceM` behind the car along the
 * road, in the car's own lane (or on the shoulder beside it), facing the traffic behind.
 */
export function WarningTriangle({ sessionRef, distanceM }: WarningTriangleProps) {
  const triangle = useMemo(() => makeWarningTriangle(), []);
  const holder = useRef<Group>(null);
  const isPlaced = useRef(false);

  useFrame(() => {
    const group = holder.current;
    if (!group) return;
    const { cabin, car, course } = sessionRef.current;
    if (!cabin.triangle) {
      group.visible = false;
      isPlaced.current = false;
      return;
    }
    if (isPlaced.current) return;
    isPlaced.current = true;
    const { path, along } = course.world.player;
    // The car's sideways offset from its planned lane, kept for the triangle.
    const here = pointAlong(path, along);
    const offset =
      (car.x - here.x) * Math.cos(here.heading) + (car.z - here.z) * Math.sin(here.heading);
    const spot = pointAlong(path, along - HALF_LENGTH.player - distanceM);
    group.position.set(
      spot.x + Math.cos(spot.heading) * offset,
      0,
      spot.z + Math.sin(spot.heading) * offset,
    );
    group.rotation.set(0, -spot.heading, 0);
    group.visible = true;
  });

  return (
    <group ref={holder} visible={false}>
      <primitive object={triangle} scale={SCALE} />
    </group>
  );
}
