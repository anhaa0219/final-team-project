'use client';
import { useMobileSettings } from './useMobileSettings';

/** A short buzz on a control press, if the phone can (Android) and the player wants it. */
export function useHaptics(): () => void {
  const { haptics } = useMobileSettings();
  return () => {
    if (!haptics || typeof navigator.vibrate !== 'function') return;
    navigator.vibrate(12);
  };
}
