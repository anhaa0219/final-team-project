'use client';
import { useEffect, useRef, useState } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import { capturePointer } from '../_lib/pointerCapture';

type Props = { input: InputReader };

export function SteeringWheelControl({ input }: Props) {
  const pointerId = useRef<number | null>(null);
  const startX = useRef(0);
  const inputRef = useRef(input);
  const [steer, setSteer] = useState(0);

  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  useEffect(() => {
    const clear = () => {
      pointerId.current = null;
      setSteer(0);
      inputRef.current.setTouchSteer(0);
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
  }, []);

  const apply = (value: number) => {
    const next = Math.max(-1, Math.min(1, value));
    setSteer(next);
    input.setTouchSteer(next);
  };

  return (
    <div
      className="pointer-events-auto relative size-[calc(var(--ctl)*1.6)] select-none rounded-full border-2 border-white/20 bg-slate-950/70 shadow-2xl"
      style={{ touchAction: 'none' }}
      onPointerDown={(event) => {
        if (pointerId.current !== null) return;
        pointerId.current = event.pointerId;
        startX.current = event.clientX;
        capturePointer(event.currentTarget, event.pointerId);
      }}
      onPointerMove={(event) => {
        if (pointerId.current !== event.pointerId) return;
        apply((event.clientX - startX.current) / 70);
      }}
      onPointerUp={(event) => {
        if (pointerId.current !== event.pointerId) return;
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          event.currentTarget.releasePointerCapture(event.pointerId);
        pointerId.current = null;
        apply(0);
      }}
      onPointerCancel={(event) => {
        if (pointerId.current !== event.pointerId) return;
        pointerId.current = null;
        apply(0);
      }}
      onLostPointerCapture={() => {
        if (pointerId.current !== null) {
          pointerId.current = null;
          apply(0);
        }
      }}
      aria-label="Жолооны хүрд"
      role="slider"
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(steer * 100)}
    >
      <div
        className="absolute inset-3 rounded-full border border-white/15"
        style={{ transform: `rotate(${steer * 70}deg)` }}
      >
        <div className="absolute left-1/2 top-2 h-5 w-1 -translate-x-1/2 rounded-full bg-amber-300" />
        <div className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-slate-800" />
        <div className="absolute left-3 right-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/15" />
      </div>
      <div className="absolute inset-x-0 bottom-2 text-center text-[10px] font-semibold text-white/60">
        STEER
      </div>
    </div>
  );
}
