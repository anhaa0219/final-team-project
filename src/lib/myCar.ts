'use client';
import { useSyncExternalStore } from 'react';
import { isStreetCarModel, type StreetCarModel } from '@/components/scene/streetCars';
import { DEFAULT_PAINT, isCarPaint, type CarPaint } from '@/lib/carPaints';

// The car the driver chose to drive and its paint, kept in this browser (no account data, see
// docs/design/car-select.md). Read by the level map's picker and by every level.
const MODEL_KEY = 'jolooch.myCar';
const PAINT_KEY = 'jolooch.myCarPaint';
const DEFAULT_CAR: StreetCarModel = 'hatchback';
const listeners = new Set<() => void>();

function read<T>(key: string, isValid: (value: unknown) => value is T, fallback: T): T {
  try {
    const saved = window.localStorage.getItem(key);
    return isValid(saved) ? saved : fallback;
  } catch {
    return fallback; // storage blocked (private mode): drive the default car
  }
}

function save(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.error('Could not save the chosen car', error);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

const readModel = () => read(MODEL_KEY, isStreetCarModel, DEFAULT_CAR);
const readPaint = () => read(PAINT_KEY, isCarPaint, DEFAULT_PAINT);

export function saveMyCar(model: StreetCarModel) {
  save(MODEL_KEY, model);
}

export function saveMyPaint(paint: CarPaint) {
  save(PAINT_KEY, paint);
}

export function useMyCar(): StreetCarModel {
  return useSyncExternalStore(subscribe, readModel, () => DEFAULT_CAR);
}

export function useMyPaint(): CarPaint {
  return useSyncExternalStore(subscribe, readPaint, () => DEFAULT_PAINT);
}
