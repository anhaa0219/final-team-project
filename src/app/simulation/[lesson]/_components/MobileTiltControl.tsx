'use client';
import type { InputReader } from '../_hooks/useDrivingInput';
import { useTiltSteering } from '../_hooks/useTiltSteering';

function hintFor(isLive: boolean, isRefused: boolean): string {
  if (isLive) return 'Утсаа хазайлга · дарж тэгшил';
  if (isRefused) return 'Мэдрэгчийг зөвшөөрсөнгүй · ⚙ дарж солино уу';
  return 'Хазайлгахыг идэвхжүүлэхийн тулд дарна уу';
}

/**
 * Tilt steering: shows how far the phone is tilted, and a button to call "this is straight".
 * Until the sensor speaks (an iPhone after a reload) the tap asks for the motion permission.
 */
export function MobileTiltControl({ input }: { input: InputReader }) {
  const { steer, isLive, isRefused, recentre, enable } = useTiltSteering(input);
  return (
    <button
      type="button"
      onClick={() => {
        recentre();
        if (!isLive) void enable();
      }}
      aria-label={isLive ? 'Хазайлтыг тэгшлэх' : 'Хазайлтыг идэвхжүүлэх'}
      className="pointer-events-auto flex w-[calc(var(--ctl)*1.9)] flex-col items-center gap-1 rounded-2xl border border-white/20 bg-slate-950/70 p-2 text-white shadow-xl"
      style={{ touchAction: 'manipulation' }}
    >
      <span className="relative h-2 w-full rounded-full bg-white/15">
        <span
          className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand"
          style={{ left: `${50 + steer * 50}%` }}
        />
      </span>
      <span className="text-[11px] font-semibold leading-tight">{hintFor(isLive, isRefused)}</span>
    </button>
  );
}
