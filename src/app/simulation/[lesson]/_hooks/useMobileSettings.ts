'use client';
import { useSyncExternalStore } from 'react';
import {
  DEFAULT_SETTINGS,
  parseSettings,
  SETTINGS_KEY,
  type MobileSettings,
} from '../_lib/mobileSettings';

const listeners = new Set<() => void>();
let cache: MobileSettings | null = null;

function readSettings(): MobileSettings {
  if (cache) return cache;
  try {
    cache = parseSettings(localStorage.getItem(SETTINGS_KEY));
  } catch (error) {
    console.error('could not read phone settings', error); // private mode, storage off
    cache = DEFAULT_SETTINGS;
  }
  return cache;
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== SETTINGS_KEY) return;
    cache = null; // changed in another tab
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function updateMobileSettings(patch: Partial<MobileSettings>) {
  cache = { ...readSettings(), ...patch };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error('could not save phone settings', error);
  }
  listeners.forEach((listener) => listener());
}

/** The player's phone control settings, shared by every component and kept across visits. */
export function useMobileSettings(): MobileSettings {
  return useSyncExternalStore(subscribe, readSettings, () => DEFAULT_SETTINGS);
}
