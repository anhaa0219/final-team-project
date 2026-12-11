'use client';

import { useSyncExternalStore } from 'react';

type MobileViewport = {
  isMobile: boolean;
  isPortrait: boolean;
};

const MOBILE_QUERY = '(pointer: coarse) and (max-width: 1200px)';
const PORTRAIT_QUERY = '(orientation: portrait)';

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
  return { isMobile, isPortrait };
}
