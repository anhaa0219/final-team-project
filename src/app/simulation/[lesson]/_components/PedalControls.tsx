'use client';
import { useEffect, useState } from 'react';
import { useHaptics } from '../_hooks/useHaptics';
import type { InputReader } from '../_hooks/useDrivingInput';
import { capturePointer } from '../_lib/pointerCapture';

type Props = { input: InputReader };

export function PedalControls({ input }: Props) {
  const [brakeId, setBrakeId] = useState<number | null>(null);
  const [accelId, setAccelId] = useState<number | null>(null);
  const buzz = useHaptics();
  const brakePressed = brakeId !== null;
  const accelPressed = accelId !== null;

  useEffect(() => {
    const clear = () => {
      setBrakeId(null);
      setAccelId(null);
      input.setTouchBrake(false);
      input.setTouchThrottle(false);
    };
    const onVisibility = () => {
      if (document.hidden) clear();
    };
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [input]);

  return (
    <div
      className="pointer-events-auto flex items-end gap-2 select-none"
      style={{ touchAction: 'none' }}
    >
      <button
        type="button"
        aria-label="Тоормос"
        className={`h-[calc(var(--ctl)*1.2)] w-[var(--ctl)] rounded-2xl border text-sm font-bold shadow-xl ${brakePressed ? 'border-rose-200 bg-rose-500/55 text-white' : 'border-rose-300/40 bg-rose-500/25 text-rose-100'}`}
        onPointerDown={(event) => {
          if (brakeId !== null) return;
          setBrakeId(event.pointerId);
          capturePointer(event.currentTarget, event.pointerId);
          buzz();
          input.setTouchBrake(true);
        }}
        onPointerUp={(event) => {
          if (brakeId !== event.pointerId) return;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          setBrakeId(null);
          input.setTouchBrake(false);
        }}
        onPointerCancel={(event) => {
          if (brakeId !== event.pointerId) return;
          setBrakeId(null);
          input.setTouchBrake(false);
        }}
        onLostPointerCapture={() => {
          if (brakeId !== null) {
            setBrakeId(null);
            input.setTouchBrake(false);
          }
        }}
      >
        BRAKE
        <span className="mt-1 block text-[10px]">Тоормос</span>
      </button>
      <button
        type="button"
        aria-label="Хурд"
        className={`h-[calc(var(--ctl)*1.45)] w-[calc(var(--ctl)*1.1)] rounded-2xl border text-sm font-bold shadow-xl ${accelPressed ? 'border-emerald-200 bg-emerald-500/55 text-white' : 'border-emerald-300/40 bg-emerald-500/25 text-emerald-100'}`}
        onPointerDown={(event) => {
          if (accelId !== null) return;
          setAccelId(event.pointerId);
          capturePointer(event.currentTarget, event.pointerId);
          buzz();
          input.setTouchThrottle(true);
        }}
        onPointerUp={(event) => {
          if (accelId !== event.pointerId) return;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          setAccelId(null);
          input.setTouchThrottle(false);
        }}
        onPointerCancel={(event) => {
          if (accelId !== event.pointerId) return;
          setAccelId(null);
          input.setTouchThrottle(false);
        }}
        onLostPointerCapture={() => {
          if (accelId !== null) {
            setAccelId(null);
            input.setTouchThrottle(false);
          }
        }}
      >
        GAS
        <span className="mt-1 block text-[10px]">Хурд</span>
      </button>
    </div>
  );
}
