'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useHaptics } from '../_hooks/useHaptics';
import type { InputReader } from '../_hooks/useDrivingInput';
import { capturePointer } from '../_lib/pointerCapture';

type Side = 'left' | 'right';
type Props = { input: InputReader };

/** Hold ◀ or ▶ to steer: the wheel turns in smoothly and comes back when you let go. */
export function MobileSteerButtons({ input }: Props) {
  const held = useRef<Record<Side, number | null>>({ left: null, right: null });
  const [pressed, setPressed] = useState<Record<Side, boolean>>({ left: false, right: false });
  const buzz = useHaptics();

  const apply = () => {
    const { left, right } = held.current;
    input.setTouchSteer((right === null ? 0 : 1) - (left === null ? 0 : 1));
    setPressed({ left: left !== null, right: right !== null });
  };

  useEffect(() => {
    const clear = () => {
      held.current = { left: null, right: null };
      setPressed({ left: false, right: false });
      input.setTouchSteer(0);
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

  const press = (side: Side) => (event: PointerEvent<HTMLButtonElement>) => {
    if (held.current[side] !== null) return;
    held.current[side] = event.pointerId;
    capturePointer(event.currentTarget, event.pointerId);
    buzz();
    apply();
  };
  const release = (side: Side) => (event: PointerEvent<HTMLButtonElement>) => {
    if (held.current[side] !== event.pointerId) return;
    held.current[side] = null;
    apply();
  };

  return (
    <div className="pointer-events-auto flex gap-2" style={{ touchAction: 'none' }}>
      {(['left', 'right'] as const).map((side) => (
        <button
          key={side}
          type="button"
          aria-label={side === 'left' ? 'Зүүн тийш эргэх' : 'Баруун тийш эргэх'}
          aria-pressed={pressed[side]}
          className={`h-[calc(var(--ctl)*1.2)] w-[calc(var(--ctl)*0.9)] rounded-2xl border text-3xl font-black shadow-xl ${pressed[side] ? 'border-brand bg-brand/70 text-black' : 'border-white/25 bg-slate-950/65 text-white'}`}
          onPointerDown={press(side)}
          onPointerUp={release(side)}
          onPointerCancel={release(side)}
          onLostPointerCapture={release(side)}
        >
          {side === 'left' ? '◀' : '▶'}
        </button>
      ))}
    </div>
  );
}
