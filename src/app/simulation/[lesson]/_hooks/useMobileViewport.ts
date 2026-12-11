'use client';

import { useSyncExternalStore } from 'react';

type MobileViewport = {
  isMobile: boolean;
  isPortrait: boolean;
  width: number;
  height: number;
};

const MOBILE_QUERY = '(pointer: coarse) and (max-width: 1200px)';
const PORTRAIT_QUERY = '(orientation: portrait)';
const SERVER_VIEWPORT = '390x844';

function subscribeQuery(query: string, onChange: () => void) {
  const media = window.matchMedia(query);
  const handler = () => onChange();
  media.addEventListener('change', handler);
  window.addEventListener('resize', handler);
  return () => {
    media.removeEventListener('change', handler);
    window.removeEventListener('resize', handler);
  };
}

const subscribeMobile = (onChange: () => void) => subscribeQuery(MOBILE_QUERY, onChange);
const subscribePortrait = (onChange: () => void) => subscribeQuery(PORTRAIT_QUERY, onChange);
const subscribeViewport = (onChange: () => void) => {
  const viewport = window.visualViewport;
  window.addEventListener('resize', onChange);
  viewport?.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('resize', onChange);
    viewport?.removeEventListener('resize', onChange);
  };
};

function getViewportSnapshot(): string {
  const viewport = window.visualViewport;
  const width = Math.round(viewport?.width ?? window.innerWidth);
  const height = Math.round(viewport?.height ?? window.innerHeight);
  return `${width}x${height}`;
}

export function useMobileViewport(): MobileViewport {
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
  const isPortrait = useSyncExternalStore(
    subscribePortrait,
    () => window.matchMedia(PORTRAIT_QUERY).matches,
    () => false,
  );
  const viewportSnapshot = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    () => SERVER_VIEWPORT,
  );
  const [width, height] = viewportSnapshot.split('x').map(Number);
  return { isMobile, isPortrait, width, height };
}
