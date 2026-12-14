'use client';
import { useEffect, useRef, useState } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';

type Props = { input: InputReader };

export function PedalControls({ input }: Props) {
  const brakePointer = useRef<number | null>(null);
  const accelPointer = useRef<number | null>(null);
  const brakeButton = useRef<HTMLButtonElement>(null);
  const accelButton = useRef<HTMLButtonElement>(null);
  const [brakeId, setBrakeId] = useState<number | null>(null);
  const [accelId, setAccelId] = useState<number | null>(null);
  const brakePressed = brakeId !== null;
  const accelPressed = accelId !== null;

  useEffect(() => {
    const clear = () => {
      const activeBrake = brakePointer.current;
      const activeAccel = accelPointer.current;
      brakePointer.current = null;
      accelPointer.current = null;
      if (activeBrake !== null && brakeButton.current?.hasPointerCapture(activeBrake)) {
        brakeButton.current.releasePointerCapture(activeBrake);
      }
      if (activeAccel !== null && accelButton.current?.hasPointerCapture(activeAccel)) {
        accelButton.current.releasePointerCapture(activeAccel);
      }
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
      className="pointer-events-auto flex items-end gap-3 select-none"
      style={{ touchAction: 'none' }}
    >
      <button
        ref={brakeButton}
        type="button"
        aria-label="Тоормос"
        aria-pressed={brakePressed}
        className={`h-[clamp(5rem,18vh,7rem)] w-[clamp(4rem,18vw,5.5rem)] rounded-2xl border text-xs font-bold shadow-xl ${brakePressed ? 'border-rose-200 bg-rose-500/60 text-white' : 'border-rose-300/50 bg-rose-950/85 text-rose-100'}`}
        onPointerDown={(event) => {
          if (brakePointer.current !== null) return;
          brakePointer.current = event.pointerId;
          setBrakeId(event.pointerId);
          event.currentTarget.setPointerCapture(event.pointerId);
          input.setTouchBrake(true);
        }}
        onPointerUp={(event) => {
          if (brakePointer.current !== event.pointerId) return;
          brakePointer.current = null;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          setBrakeId(null);
          input.setTouchBrake(false);
        }}
        onPointerCancel={(event) => {
          if (brakePointer.current !== event.pointerId) return;
          brakePointer.current = null;
          setBrakeId(null);
          input.setTouchBrake(false);
        }}
        onLostPointerCapture={(event) => {
          if (brakePointer.current === event.pointerId) {
            brakePointer.current = null;
            setBrakeId(null);
            input.setTouchBrake(false);
          }
        }}
      >
        BRAKE
        <span className="mt-1 block text-[10px]">Тоормос</span>
      </button>
      <button
        ref={accelButton}
        type="button"
        aria-label="Хурд"
        aria-pressed={accelPressed}
        className={`h-[clamp(5rem,20vh,7.5rem)] w-[clamp(4rem,20vw,5.5rem)] rounded-2xl border text-xs font-bold shadow-xl ${accelPressed ? 'border-emerald-200 bg-emerald-500/60 text-white' : 'border-emerald-300/50 bg-emerald-950/85 text-emerald-100'}`}
        onPointerDown={(event) => {
          if (accelPointer.current !== null) return;
          accelPointer.current = event.pointerId;
          setAccelId(event.pointerId);
          event.currentTarget.setPointerCapture(event.pointerId);
          input.setTouchThrottle(true);
        }}
        onPointerUp={(event) => {
          if (accelPointer.current !== event.pointerId) return;
          accelPointer.current = null;
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
          setAccelId(null);
          input.setTouchThrottle(false);
        }}
        onPointerCancel={(event) => {
          if (accelPointer.current !== event.pointerId) return;
          accelPointer.current = null;
          setAccelId(null);
          input.setTouchThrottle(false);
        }}
        onLostPointerCapture={(event) => {
          if (accelPointer.current === event.pointerId) {
            accelPointer.current = null;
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
