'use client';

import { useSyncExternalStore } from 'react';

type MobileViewport = {
  isMobile: boolean;
  isPortrait: boolean;
};

// Touch-first devices of any size (phones and tablets); touch laptops keep the keyboard UI.
const MOBILE_QUERY = '(hover: none) and (pointer: coarse)';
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
