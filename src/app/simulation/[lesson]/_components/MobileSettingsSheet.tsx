'use client';
import { MobileSettingsForm } from './MobileSettingsForm';

/** The ⚙ settings panel, over the road while driving or over the briefing. */
export function MobileSettingsSheet({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center-safe justify-center overflow-y-auto bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Удирдлагын тохиргоо"
        className="max-h-full w-full max-w-sm overflow-y-auto rounded-2xl border border-white/15 bg-slate-950/95 p-4 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <MobileSettingsForm />
        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-11 w-full rounded-xl bg-brand px-3 text-sm font-black text-black"
        >
          Болсон
        </button>
      </div>
    </div>
  );
}
