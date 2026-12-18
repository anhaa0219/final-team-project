'use client';
import { useEffect, useRef } from 'react';
import { ArrowCircle } from '@/components/game/ArrowCircle';
import { PRIMARY_BUTTON } from '@/lib/ui';

type StartButtonProps = { onStart: () => void; className?: string };

/**
 * The briefing's "Эхлэх". It takes the focus when the card opens, so Enter starts the drive, but
 * without scrolling to it: `autoFocus` would scroll a tall card down and hide its title.
 */
export function StartButton({ onStart, className = '' }: StartButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus({ preventScroll: true }), []);
  return (
    <button
      ref={button}
      type="button"
      onClick={onStart}
      className={`group inline-flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${className}`}
    >
      <span className={`${PRIMARY_BUTTON} text-base sm:text-lg`}>Эхлэх</span>
      <ArrowCircle />
    </button>
  );
}
