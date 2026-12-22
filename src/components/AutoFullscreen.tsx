'use client';
import { useEffect } from 'react';
import {
  EXITED_KEY,
  type ScreenState,
  TYPING_TARGETS,
  shouldAutoFullscreen,
} from '@/lib/autoFullscreen';

function readExited(): boolean {
  try {
    return sessionStorage.getItem(EXITED_KEY) === '1';
  } catch {
    return false; // storage blocked (private mode): fall back to the in-page check
  }
}

function rememberExited() {
  try {
    sessionStorage.setItem(EXITED_KEY, '1');
  } catch {
    // storage blocked: the user may be asked again after a reload, nothing breaks
  }
}

function readScreen(): ScreenState {
  return {
    canFullscreen: document.fullscreenEnabled === true,
    isFullscreen: document.fullscreenElement !== null,
    isTouch: window.matchMedia('(pointer: coarse)').matches,
    shortSide: Math.min(window.screen.width, window.screen.height),
    wasExited: readExited(),
  };
}

/**
 * Android phones: the first real tap hides the browser's address bar and the status bar, like an
 * app. Browsers allow this only from a tap, never on load. Skips iPhone (no Fullscreen API),
 * tablets, computers and taps into text fields; once the user leaves fullscreen it stays off for
 * the visit. Listens after the tap's own handlers (bubble phase), so the tap still does its job.
 */
export function AutoFullscreen() {
  useEffect(() => {
    const goFullscreen = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(TYPING_TARGETS)) return;
      if (!shouldAutoFullscreen(readScreen())) return;
      document.documentElement
        .requestFullscreen({ navigationUI: 'hide' })
        .catch((error: unknown) => console.error('auto fullscreen refused', error));
    };
    const noteExit = () => {
      if (!document.fullscreenElement) rememberExited();
    };
    window.addEventListener('click', goFullscreen);
    document.addEventListener('fullscreenchange', noteExit);
    return () => {
      window.removeEventListener('click', goFullscreen);
      document.removeEventListener('fullscreenchange', noteExit);
    };
  }, []);
  return null;
}
