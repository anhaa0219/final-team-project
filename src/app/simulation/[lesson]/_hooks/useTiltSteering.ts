'use client';
import { useEffect, useRef, useState } from 'react';
import { newTiltCentre, readTilt, ROTATE_SETTLE_MS, tiltDegrees } from '../_lib/assist';
import type { InputReader } from './useDrivingInput';

type OrientationWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

/** iPhone asks the player before a page may read the motion sensors; must run from a tap. */
export async function requestTiltPermission(): Promise<boolean> {
  if (typeof DeviceOrientationEvent === 'undefined') return false;
  const api = DeviceOrientationEvent as OrientationWithPermission;
  if (typeof api.requestPermission !== 'function') return true; // Android: no prompt needed
  try {
    return (await api.requestPermission()) === 'granted';
  } catch (error) {
    console.error('motion permission failed', error);
    return false;
  }
}

function screenAngle(): number {
  // Old iPhones have no screen.orientation, only the older window.orientation.
  return screen.orientation?.angle ?? window.orientation ?? 0;
}

/**
 * Steers by tilting the phone. The way the phone is held when driving starts (or after the
 * phone is turned, or the player taps "recentre") counts as straight ahead. Returns the current
 * steering for the HUD, and whether any reading has come yet (iPhone: not before a tap allows it).
 */
export function useTiltSteering(input: InputReader) {
  const [steer, setSteer] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const [isRefused, setIsRefused] = useState(false);
  const [grants, setGrants] = useState(0); // listen again once the player allows the sensor
  const centre = useRef(newTiltCentre(0));

  useEffect(() => {
    const show = (value: number) => {
      input.setTouchSteer(value);
      setSteer(value);
    };
    const onTilt = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;
      setIsLive(true);
      const degrees = tiltDegrees(event.beta, event.gamma, screenAngle());
      const next = readTilt(centre.current, degrees, performance.now());
      centre.current = next.centre;
      show(next.steer);
    };
    // While the screen turns the old axis reads as a hard turn: go straight, wait, learn again.
    const onRotate = () => {
      centre.current = newTiltCentre(performance.now(), ROTATE_SETTLE_MS);
      show(0);
    };
    const rotation = screen.orientation ? 'change' : 'orientationchange';
    const rotator: EventTarget = screen.orientation ?? window;
    window.addEventListener('deviceorientation', onTilt);
    rotator.addEventListener(rotation, onRotate);
    return () => {
      window.removeEventListener('deviceorientation', onTilt);
      rotator.removeEventListener(rotation, onRotate);
      input.setTouchSteer(0);
    };
  }, [input, grants]);

  const recentre = () => {
    centre.current = newTiltCentre(performance.now());
    input.setTouchSteer(0);
    setSteer(0);
  };

  // iPhone forgets the motion permission on reload; it may only be asked from a tap.
  const enable = async () => {
    const isAllowed = await requestTiltPermission();
    setIsRefused(!isAllowed);
    if (isAllowed) setGrants((count) => count + 1);
  };

  return { steer, isLive, isRefused, recentre, enable };
}
