// Tiny external store: the 3D loop writes ~10×/s, the HTML HUD reads with useSyncExternalStore.
import { START_CABIN, type Cabin } from './cabin';
import type { Selector } from './gearbox';
import type { LessonStatus } from './rules';
import type { LightPhase } from './world';

export type HudSnapshot = {
  speedKmh: number;
  gear: number | null;
  selector: Selector;
  rpm: number;
  timeSeconds: number;
  status: LessonStatus;
  reason: string;
  light: LightPhase;
  cabin: Cabin;
  limitKmh: number | null; // where the car is (chapter levels); null = the lesson's fixed limit
};

export type HudStore = {
  get: () => HudSnapshot;
  set: (next: HudSnapshot) => void;
  subscribe: (listener: () => void) => () => void;
};

export const START_HUD: HudSnapshot = {
  speedKmh: 0,
  gear: null,
  selector: 'D',
  rpm: 0,
  timeSeconds: 0,
  status: 'driving',
  reason: '',
  light: 'green',
  cabin: START_CABIN,
  limitKmh: null,
};

export function createHudStore(): HudStore {
  let snapshot = START_HUD;
  const listeners = new Set<() => void>();
  return {
    get: () => snapshot,
    set: (next) => {
      snapshot = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
