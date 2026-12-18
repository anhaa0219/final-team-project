'use client';
import { useEffect, useRef } from 'react';
import { PANEL } from '@/lib/ui';

type ExitPromptProps = { onLeave: () => void; onStay: () => void };

/**
 * "Гарах уу?" over a lesson in progress. Esc or Үргэлжлүүлэх keeps driving. The two buttons stack
 * when the card is too narrow for "Үргэлжлүүлэх" (320 px wide phones).
 */
export function ExitPrompt({ onLeave, onStay }: ExitPromptProps) {
  const stayButton = useRef<HTMLButtonElement>(null);
  useEffect(() => stayButton.current?.focus(), []);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="exit-prompt-title"
      className="absolute inset-0 z-50 grid place-items-center bg-black/60 p-4"
      onClick={onStay}
    >
      <div
        className={`${PANEL} w-full max-w-xs space-y-4 p-6 text-center text-white`}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="exit-prompt-title" className="font-display text-3xl font-black">
          Гарах уу?
        </h2>
        <p className="text-sm text-white/60">Энэ оролдлого тооцогдохгүй.</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-3">
          <button
            ref={stayButton}
            type="button"
            onClick={onStay}
            className="min-h-11 rounded-full border border-white/20 px-2 text-sm font-semibold transition hover:bg-white/10"
          >
            Үргэлжлүүлэх
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="min-h-11 rounded-full bg-rose-600 px-2 text-sm font-bold transition hover:bg-rose-500"
          >
            Гарах
          </button>
        </div>
      </div>
    </div>
  );
}
