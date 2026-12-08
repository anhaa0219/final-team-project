'use client';
import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';
import type { Group } from 'three';

const DEAD_ZONE = 0.25; // centre of the screen = look straight ahead
const MAX_YAW = 1.35; // ~77°, enough to see out of the side windows
const MAX_PITCH = 0.4;

const shaped = (value: number) =>
  Math.sign(value) * Math.max(0, (Math.abs(value) - DEAD_ZONE) / (1 - DEAD_ZONE));

/**
 * Turns the driver's head toward the mouse: move to the screen edge to look out of the side
 * window, up/down to glance at the mirror or the dials. The neck pivot also leans a little.
 */
export function useHeadLook(headRef: RefObject<Group | null>, basePitch: number) {
  useFrame(({ pointer }, delta) => {
    const head = headRef.current;
    if (!head) return;
    const ease = Math.min(1, delta * 5);
    const yaw = -shaped(pointer.x) * MAX_YAW;
    const pitch = basePitch + shaped(pointer.y) * MAX_PITCH;
    head.rotation.y += (yaw - head.rotation.y) * ease;
    head.rotation.x += (pitch - head.rotation.x) * ease;
  });
}
