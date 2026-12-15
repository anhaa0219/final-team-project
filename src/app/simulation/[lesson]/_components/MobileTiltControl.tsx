'use client';
import type { InputReader } from '../_hooks/useDrivingInput';
import { useTiltSteering } from '../_hooks/useTiltSteering';

/** Tilt steering: shows how far the phone is tilted, and a button to call "this is straight". */
export function MobileTiltControl({ input }: { input: InputReader }) {
  const { steer, recentre } = useTiltSteering(input);
  return (
    <button
      type="button"
      onClick={recentre}
      aria-label="Хазайлтыг тэгшлэх"
      className="pointer-events-auto flex w-[calc(var(--ctl)*1.9)] flex-col items-center gap-1 rounded-2xl border border-white/20 bg-slate-950/70 p-2 text-white shadow-xl"
      style={{ touchAction: 'manipulation' }}
    >
      <span className="relative h-2 w-full rounded-full bg-white/15">
        <span
          className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand"
          style={{ left: `${50 + steer * 50}%` }}
        />
      </span>
      <span className="text-[11px] font-semibold leading-tight">Утсаа хазайлга · дарж тэгшил</span>
    </button>
  );
}
