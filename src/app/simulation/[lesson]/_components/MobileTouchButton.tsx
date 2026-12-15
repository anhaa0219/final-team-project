'use client';
import type { ReactNode } from 'react';
import { useHaptics } from '../_hooks/useHaptics';

type MobileTouchButtonProps = {
  label: string; // spoken name (aria-label)
  isActive?: boolean;
  isAlert?: boolean; // pulses red, e.g. the belt while it is off
  isLarge?: boolean; // the big signal arrows
  onPress: () => void;
  children: ReactNode;
};

/** A translucent round-cornered control that floats over the road. Lit when active. */
export function MobileTouchButton({
  label,
  isActive = false,
  isAlert = false,
  isLarge = false,
  onPress,
  children,
}: MobileTouchButtonProps) {
  const buzz = useHaptics();
  const tone = isAlert
    ? 'animate-pulse bg-rose-600/80 text-white ring-rose-200'
    : isActive
      ? 'bg-brand/85 text-black ring-brand'
      : 'bg-black/25 text-white ring-white/15';
  const size = isLarge
    ? 'h-[max(44px,calc(var(--ctl)*0.75))] min-w-[max(48px,calc(var(--ctl)*0.9))]'
    : 'h-11 min-w-11';
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isActive}
      onClick={() => {
        buzz();
        onPress();
      }}
      className={`pointer-events-auto grid select-none place-items-center rounded-xl px-2 text-sm font-bold ring-1 drop-shadow ${size} ${tone}`}
      style={{ touchAction: 'manipulation' }}
    >
      {children}
    </button>
  );
}
