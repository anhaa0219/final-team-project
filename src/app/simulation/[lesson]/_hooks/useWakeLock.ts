'use client';
import { useEffect } from 'react';

/**
 * Keeps the phone screen on while mounted (a lesson is being driven). Taken again when the tab
 * comes back, because browsers drop the lock when the page is hidden. Unsupported → does nothing.
 */
export function useWakeLock() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    let isActive = true;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (isActive) sentinel = next;
        else await next.release();
      } catch {
        // Refused (low battery, power saver, embedded browser): the game works without it.
      }
    };
    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      isActive = false;
      document.removeEventListener('visibilitychange', request);
      void sentinel?.release().catch((error: unknown) => console.error(error));
    };
  }, []);
}
