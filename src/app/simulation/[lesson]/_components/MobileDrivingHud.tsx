'use client';
import { isOverLimit } from '../_lib/speedLimit';

type MobileDrivingHudProps = { speedKmh: number; limitKmh: number };

/** The speed readout in the top-left corner: no card, just the number and the limit sign. */
export function MobileDrivingHud({ speedKmh, limitKmh }: MobileDrivingHudProps) {
  const isOver = isOverLimit(speedKmh, limitKmh);
  return (
    <div className="flex items-center gap-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
      <span
        className={`font-display text-3xl font-black tabular-nums ${isOver ? 'text-rose-400' : 'text-white'}`}
      >
        {Math.round(speedKmh)}
      </span>
      <span className="text-xs font-semibold text-white/80">км/ц</span>
      <span
        aria-label={`Хурдны хязгаар ${limitKmh}`}
        className="grid size-8 place-items-center rounded-full border-[3px] border-rose-500 bg-white text-xs font-black text-black"
      >
        {limitKmh}
      </span>
    </div>
  );
}
