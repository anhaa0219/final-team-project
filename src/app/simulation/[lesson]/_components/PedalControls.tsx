'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import { useHaptics } from '../_hooks/useHaptics';
import type { InputReader } from '../_hooks/useDrivingInput';
import { capturePointer } from '../_lib/pointerCapture';

type Props = { input: InputReader };

// Rubber ribs across each pedal, drawn with a gradient (no image).
const RIBS: CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(0deg, rgba(255,255,255,0.14) 0 3px, transparent 3px 11px)',
};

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
        style={RIBS}
        aria-label="Тоормос"
        className={`flex h-[calc(var(--ctl)*1.3)] w-[calc(var(--ctl)*0.85)] flex-col items-center justify-end rounded-2xl pb-2 text-xs font-bold ring-1 ${brakePressed ? 'bg-rose-500/50 text-white ring-rose-200' : 'bg-black/30 text-white/85 ring-white/15'}`}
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
        Тоормос
      </button>
      <button
        type="button"
        style={RIBS}
        aria-label="Хурд"
        className={`flex h-[calc(var(--ctl)*1.7)] w-[calc(var(--ctl)*0.85)] flex-col items-center justify-end rounded-2xl pb-2 text-xs font-bold ring-1 ${accelPressed ? 'bg-emerald-500/50 text-white ring-emerald-200' : 'bg-black/30 text-white/85 ring-white/15'}`}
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
        Хурд
      </button>
    </div>
  );
}
