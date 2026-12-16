'use client';
import { useEffect, useRef, useState } from 'react';
import { cruiseThrottle } from '../_lib/assist';
import type { CabinKey } from '../_lib/cabin';
import type { Selector } from '../_lib/gearbox';
import type { DriveInput } from '../_lib/vehicle';

const STEER_SPEED = 1.1;
const RETURN_SPEED = 2.8;
const PEDAL_SPEED = 4;
const CABIN_KEYS: Record<string, CabinKey> = {
  KeyQ: 'signalLeft',
  KeyE: 'signalRight',
  KeyH: 'hazard',
  KeyL: 'lights',
  KeyB: 'belt',
  KeyT: 'triangle',
};

type TouchState = { steer: number; throttle: number; brake: number };

export type InputReader = {
  read: (dt: number, speedKmh?: number) => DriveInput;
  consumeReverseToggle: () => boolean;
  consumeCabinKeys: () => CabinKey[];
  pressCabinKey: (key: CabinKey) => void; // touch buttons, same queue as Q / E / H / L / B / T
  requestSelector: (selector: Selector) => void;
  consumeSelector: () => Selector | null;
  setTouchSteer: (value: number) => void;
  setTouchThrottle: (active: boolean) => void;
  setTouchBrake: (active: boolean) => void;
  clearTouchInput: () => void;
  setCruise: (targetKmh: number | null) => void; // "Авто хурд"; null = off
};

function approach(current: number, target: number, maxDelta: number): number {
  return current + Math.max(-maxDelta, Math.min(maxDelta, target - current));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function readGamepad(): DriveInput | null {
  const pad = navigator.getGamepads?.().find((gamepad) => gamepad !== null);
  if (!pad) return null;
  const steer = Math.abs(pad.axes[0] ?? 0) > 0.05 ? (pad.axes[0] ?? 0) : 0;
  const throttle = pad.buttons[7]?.value ?? 0;
  const brake = pad.buttons[6]?.value ?? 0;
  if (steer === 0 && throttle < 0.02 && brake < 0.02) return null;
  return { steer, throttle, brake, handbrake: pad.buttons[0]?.pressed ?? false };
}

export function useDrivingInput(): InputReader {
  const keys = useRef(new Set<string>());
  const smooth = useRef({ steer: 0, throttle: 0, brake: 0 });
  const reverseToggle = useRef(false);
  const cabinKeys = useRef<CabinKey[]>([]);
  const selector = useRef<Selector | null>(null);
  const cruise = useRef<number | null>(null);
  const touch = useRef<TouchState>({ steer: 0, throttle: 0, brake: 0 });

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.code === 'KeyR' && !event.repeat) reverseToggle.current = true;
      const cabinKey = CABIN_KEYS[event.code];
      if (cabinKey && !event.repeat) cabinKeys.current.push(cabinKey);
      keys.current.add(event.code);
    };
    const up = (event: KeyboardEvent) => keys.current.delete(event.code);
    const clear = () => {
      keys.current.clear();
      touch.current = { steer: 0, throttle: 0, brake: 0 };
      smooth.current.throttle = 0;
      smooth.current.brake = 0;
    };
    const handleVisibility = () => {
      if (document.hidden) clear();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const [reader] = useState<InputReader>(() => ({
    read: (dt, speedKmh = 0) => {
      const pad = readGamepad();
      if (pad) return pad;
      const held = (...codes: string[]) => codes.some((code) => keys.current.has(code));
      const keySteer = (held('KeyD', 'ArrowRight') ? 1 : 0) - (held('KeyA', 'ArrowLeft') ? 1 : 0);
      const steerTarget = touch.current.steer !== 0 ? touch.current.steer : keySteer;
      const pedal = Math.max(held('KeyW', 'ArrowUp') ? 1 : 0, touch.current.throttle);
      const brakeTarget = Math.max(held('KeyS', 'ArrowDown') ? 1 : 0, touch.current.brake);
      // Авто хурд: with no pedal pressed the car eases up to the cruise speed; braking wins.
      const cruiseGas =
        cruise.current === null || brakeTarget > 0 ? 0 : cruiseThrottle(speedKmh, cruise.current);
      const throttleTarget = Math.max(pedal, cruiseGas);
      const state = smooth.current;
      const steerRate = steerTarget === 0 && touch.current.steer === 0 ? RETURN_SPEED : STEER_SPEED;
      state.steer = approach(state.steer, clamp(steerTarget, -1, 1), steerRate * dt);
      state.throttle = approach(
        state.throttle,
        throttleTarget > 0 && brakeTarget > 0 ? 0 : throttleTarget,
        PEDAL_SPEED * dt,
      );
      state.brake = approach(state.brake, brakeTarget, PEDAL_SPEED * dt);
      return { ...state, handbrake: held('Space') };
    },
    consumeReverseToggle: () => {
      const wanted = reverseToggle.current;
      reverseToggle.current = false;
      return wanted;
    },
    consumeCabinKeys: () => cabinKeys.current.splice(0),
    pressCabinKey: (key) => {
      cabinKeys.current.push(key);
    },
    requestSelector: (wanted) => {
      selector.current = wanted;
    },
    consumeSelector: () => {
      const wanted = selector.current;
      selector.current = null;
      return wanted;
    },
    setTouchSteer: (value) => {
      touch.current.steer = clamp(value, -1, 1);
    },
    setTouchThrottle: (active) => {
      touch.current.throttle = active ? 1 : 0;
    },
    setTouchBrake: (active) => {
      touch.current.brake = active ? 1 : 0;
    },
    setCruise: (targetKmh) => {
      cruise.current = targetKmh;
    },
    clearTouchInput: () => {
      touch.current = { steer: 0, throttle: 0, brake: 0 };
    },
  }));

  return reader;
}
