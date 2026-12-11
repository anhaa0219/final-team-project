'use client';
import { useEffect, useRef, useState } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { MobileControlMetrics } from '../_lib/mobileCockpitLayout';

type Props = { input: InputReader; metrics: MobileControlMetrics };

export function SteeringWheelControl({ input, metrics }: Props) {
  const pointerId = useRef<number | null>(null);
  const control = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const inputRef = useRef(input);
  const [steer, setSteer] = useState(0);

  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  useEffect(() => {
    const clear = () => {
      const activePointer = pointerId.current;
      pointerId.current = null;
      if (activePointer !== null && control.current?.hasPointerCapture(activePointer)) {
        control.current.releasePointerCapture(activePointer);
      }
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
      ref={control}
      className={`pointer-events-auto relative shrink-0 select-none rounded-full border-2 ${Math.abs(steer) > 0.02 ? 'border-amber-300 bg-slate-900/90' : 'border-white/25 bg-slate-950/80'} shadow-2xl`}
      style={{
        touchAction: 'none',
        width: metrics.steeringDiameter,
        height: metrics.steeringDiameter,
      }}
      onPointerDown={(event) => {
        if (pointerId.current !== null) return;
        pointerId.current = event.pointerId;
        startX.current = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (pointerId.current !== event.pointerId) return;
        apply((event.clientX - startX.current) / metrics.steeringTravel);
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
      onKeyDown={(event) => {
        if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return;
        event.preventDefault();
        event.stopPropagation();
        apply(steer + (event.code === 'ArrowLeft' ? -0.1 : 0.1));
      }}
      onKeyUp={(event) => {
        if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return;
        event.preventDefault();
        event.stopPropagation();
        apply(0);
      }}
      aria-label="Жолооны хүрд. Зүүн эсвэл баруун тийш чирж жолоодно."
      role="slider"
      tabIndex={0}
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(steer * 100)}
      aria-valuetext={`${Math.round(Math.abs(steer) * 100)}% ${steer < 0 ? 'зүүн' : steer > 0 ? 'баруун' : 'төв'}`}
    >
      <div
        className="absolute inset-2 rounded-full border border-white/20"
        style={{ transform: `rotate(${steer * 70}deg)` }}
      >
        <div className="absolute left-1/2 top-2 h-5 w-1 -translate-x-1/2 rounded-full bg-amber-300" />
        <div className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-slate-800" />
        <div className="absolute left-3 right-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/15" />
      </div>
      <div className="absolute inset-x-0 bottom-1 text-center text-[9px] font-bold text-white/75">
        STEER
      </div>
    </div>
  );
}
