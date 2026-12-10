'use client';
import { useEffect, useRef, useState } from 'react';
import type { CabinKey } from '../_lib/cabin';
import type { DriveInput } from '../_lib/vehicle';

const STEER_SPEED = 1.1; // how fast the wheel turns while A/D is held (full lock in ~0.9 s)
const RETURN_SPEED = 2.8; // self-centring when released
const PEDAL_SPEED = 4; // keyboard pedals ease in instead of jumping 0 → 1
const CABIN_KEYS: Record<string, CabinKey> = {
  KeyQ: 'signalLeft',
  KeyE: 'signalRight',
  KeyH: 'hazard',
  KeyL: 'lights',
  KeyB: 'belt',
};

export type InputReader = {
  read: (dt: number) => DriveInput;
  consumeReverseToggle: () => boolean;
  consumeCabinKeys: () => CabinKey[];
};

function approach(current: number, target: number, maxDelta: number): number {
  return current + Math.max(-maxDelta, Math.min(maxDelta, target - current));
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

/**
 * Keyboard (W/S/A/D or arrows, Space = handbrake, R = drive/reverse, Q/E signals, H hazard,
 * L headlights, B seat belt) plus any gamepad or wheel.
 */
export function useDrivingInput(): InputReader {
  const keys = useRef(new Set<string>());
  const smooth = useRef({ steer: 0, throttle: 0, brake: 0 });
  const reverseToggle = useRef(false);
  const cabinKeys = useRef<CabinKey[]>([]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.code === 'KeyR' && !event.repeat) reverseToggle.current = true;
      const cabinKey = CABIN_KEYS[event.code];
      if (cabinKey && !event.repeat) cabinKeys.current.push(cabinKey);
      keys.current.add(event.code);
    };
    const up = (event: KeyboardEvent) => keys.current.delete(event.code);
    const clear = () => keys.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, []);

  const [reader] = useState<InputReader>(() => ({
    read: (dt) => {
      const pad = readGamepad();
      if (pad) return pad;
      const held = (...codes: string[]) => codes.some((code) => keys.current.has(code));
      const steerTarget =
        (held('KeyD', 'ArrowRight') ? 1 : 0) - (held('KeyA', 'ArrowLeft') ? 1 : 0);
      const state = smooth.current;
      const steerRate = steerTarget === 0 ? RETURN_SPEED : STEER_SPEED;
      state.steer = approach(state.steer, steerTarget, steerRate * dt);
      state.throttle = approach(state.throttle, held('KeyW', 'ArrowUp') ? 1 : 0, PEDAL_SPEED * dt);
      state.brake = approach(state.brake, held('KeyS', 'ArrowDown') ? 1 : 0, PEDAL_SPEED * dt);
      return { ...state, handbrake: held('Space') };
    },
    consumeReverseToggle: () => {
      const wanted = reverseToggle.current;
      reverseToggle.current = false;
      return wanted;
    },
    consumeCabinKeys: () => cabinKeys.current.splice(0),
  }));

  return reader;
}
