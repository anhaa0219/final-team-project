'use client';
import { useEffect, useState } from 'react';
import { createDriveInputState } from '../_lib/driveInputState';
import type { DriveInput } from '../_lib/vehicle';

type DriveInputState = ReturnType<typeof createDriveInputState>;
export type InputReader = Omit<DriveInputState, 'read'> & { read: (dt: number) => DriveInput };

function readGamepad(): DriveInput | null {
  const pad = navigator.getGamepads?.().find((gamepad) => gamepad !== null);
  if (!pad) return null;
  const steer = Math.abs(pad.axes[0] ?? 0) > 0.05 ? (pad.axes[0] ?? 0) : 0;
  const throttle = pad.buttons[7]?.value ?? 0;
  const brake = pad.buttons[6]?.value ?? 0;
  const handbrake = pad.buttons[0]?.pressed ?? false;
  if (steer === 0 && throttle < 0.02 && brake < 0.02 && !handbrake) return null;
  return { steer, throttle, brake, handbrake };
}

export function useDrivingInput(): InputReader {
  const [reader] = useState<InputReader>(() => {
    const state = createDriveInputState();
    return { ...state, read: (dt) => state.read(dt, readGamepad()) };
  });

  useEffect(() => {
    const down = (event: KeyboardEvent) => reader.keyDown(event.code, event.repeat);
    const up = (event: KeyboardEvent) => reader.keyUp(event.code);
    const clear = () => reader.reset();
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
  }, [reader]);

  return reader;
}
