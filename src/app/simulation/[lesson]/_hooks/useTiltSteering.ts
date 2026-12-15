'use client';
import { useEffect, useRef, useState } from 'react';
import { tiltDegrees, tiltSteer } from '../_lib/assist';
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
  return screen.orientation?.angle ?? 0;
}

/**
 * Steers by tilting the phone. The way the phone is held when driving starts (or when the
 * player taps "recentre") counts as straight ahead. Returns the current steering for the HUD.
 */
export function useTiltSteering(input: InputReader) {
  const [steer, setSteer] = useState(0);
  const neutral = useRef<number | null>(null);
  const latest = useRef(0);

  useEffect(() => {
    const onTilt = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;
      latest.current = tiltDegrees(event.beta, event.gamma, screenAngle());
      neutral.current ??= latest.current;
      const value = tiltSteer(latest.current, neutral.current);
      input.setTouchSteer(value);
      setSteer(value);
    };
    const onRotate = () => {
      neutral.current = null; // a new way of holding the phone: take it as straight again
    };
    window.addEventListener('deviceorientation', onTilt);
    screen.orientation?.addEventListener('change', onRotate);
    return () => {
      window.removeEventListener('deviceorientation', onTilt);
      screen.orientation?.removeEventListener('change', onRotate);
      input.setTouchSteer(0);
    };
  }, [input]);

  const recentre = () => {
    neutral.current = latest.current;
    input.setTouchSteer(0);
    setSteer(0);
  };

  return { steer, recentre };
}
