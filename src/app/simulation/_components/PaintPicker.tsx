'use client';
import { CAR_PAINTS } from '@/lib/carPaints';
import { saveMyPaint, useMyPaint } from '@/lib/myCar';

/** A row of round swatches: the paint of "my car" in every lesson. */
export function PaintPicker() {
  const chosen = useMyPaint();
  const chosenLabel = CAR_PAINTS.find(({ hex }) => hex === chosen)?.label;

  return (
    <div className="space-y-2">
      <p className="text-sm text-white/55">
        Өнгө: <span className="font-semibold text-white">{chosenLabel}</span>
      </p>
      <div className="flex gap-0.5 sm:gap-2">
        {CAR_PAINTS.map(({ label, hex }) => (
          <button
            key={hex}
            type="button"
            aria-label={label}
            aria-pressed={hex === chosen}
            title={label}
            onClick={() => saveMyPaint(hex)}
            className={`max-w-11 flex-1 rounded-full border-2 p-1 transition ${
              hex === chosen ? 'border-brand' : 'border-transparent hover:border-white/40'
            }`}
          >
            <span
              className="block aspect-square w-full rounded-full border border-white/30"
              style={{ backgroundColor: hex }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
