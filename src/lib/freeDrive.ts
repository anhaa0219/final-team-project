'use client';
import { useSyncExternalStore } from 'react';

// Whether this browser has been offered the free drive (see docs/design/free-drive.md). Not account
// data: on another device the invitation simply shows once more.
const KEY = 'jolooch.freeDriveSeen';
const listeners = new Set<() => void>();

function readSeen(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return true; // storage blocked: never nag on every visit
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function markFreeDriveSeen() {
  try {
    window.localStorage.setItem(KEY, '1');
  } catch (error) {
    console.error('Could not remember the free drive invitation', error);
  }
  listeners.forEach((listener) => listener());
}

export function useFreeDriveSeen(): boolean {
  return useSyncExternalStore(subscribe, readSeen, () => true);
}
