'use client';
import type { ReactNode } from 'react';
import { useHaptics } from '../_hooks/useHaptics';

type MobileTouchButtonProps = {
  label: string; // spoken name (aria-label)
  isActive?: boolean;
  isAlert?: boolean; // pulses red, e.g. the belt while it is off
  onPress: () => void;
  children: ReactNode;
};

/** A 44 px+ glass button for the phone controls. Lit when active. */
export function MobileTouchButton({
  label,
  isActive = false,
  isAlert = false,
  onPress,
  children,
}: MobileTouchButtonProps) {
  const buzz = useHaptics();
  const tone = isAlert
    ? 'animate-pulse border-rose-200 bg-rose-600/85 text-white'
    : isActive
      ? 'border-brand bg-brand/80 text-black'
      : 'border-white/20 bg-slate-950/70 text-white';
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isActive}
      onClick={() => {
        buzz();
        onPress();
      }}
      className={`pointer-events-auto grid h-11 min-w-11 select-none place-items-center rounded-xl border px-2 text-sm font-bold shadow-lg ${tone}`}
      style={{ touchAction: 'manipulation' }}
    >
      {children}
    </button>
  );
}
