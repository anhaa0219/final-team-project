'use client';
import { useSyncExternalStore } from 'react';
import { isStreetCarModel, type StreetCarModel } from '@/components/scene/streetCars';

// The car the driver chose to drive, kept in this browser (no account data, see
// docs/design/car-select.md). Read by the level map's picker and by every level.
const KEY = 'jolooch.myCar';
const DEFAULT_CAR: StreetCarModel = 'hatchback';
const listeners = new Set<() => void>();

function readMyCar(): StreetCarModel {
  try {
    const saved = window.localStorage.getItem(KEY);
    return isStreetCarModel(saved) ? saved : DEFAULT_CAR;
  } catch {
    return DEFAULT_CAR; // storage blocked (private mode): drive the default car
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

export function saveMyCar(model: StreetCarModel) {
  try {
    window.localStorage.setItem(KEY, model);
  } catch (error) {
    console.error('Could not save the chosen car', error);
  }
  listeners.forEach((listener) => listener());
}

export function useMyCar(): StreetCarModel {
  return useSyncExternalStore(subscribe, readMyCar, () => DEFAULT_CAR);
}
