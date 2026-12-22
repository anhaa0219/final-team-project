import { ACCENT_GRADIENT, GRADIENT_TEXT, PANEL } from '@/lib/ui';

type TestsProgressProps = { solved: number; total: number };

/** «123 / 800»: how many of the 800 questions the user has answered right, with a bar. */
export function TestsProgress({ solved, total }: TestsProgressProps) {
  const share = total === 0 ? 0 : solved / total;
  return (
    <div className={`${PANEL} w-full max-w-md space-y-3 px-5 py-4`}>
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Ахиц</p>
        <p className="font-display text-xl font-black tabular-nums">{Math.round(share * 100)}%</p>
      </div>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span
          className={`whitespace-nowrap font-display text-4xl font-black tabular-nums leading-none ${GRADIENT_TEXT}`}
        >
          {solved} / {total}
        </span>
        <span className="text-sm text-white/60">асуултад зөв хариулсан</span>
      </p>
      <div
        role="progressbar"
        aria-label="800 тестийн ахиц"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={solved}
        aria-valuetext={`${solved} / ${total} асуулт`}
        className="h-2.5 w-full rounded-full bg-white/15 ring-1 ring-white/10"
      >
        {solved > 0 && (
          <div
            className={`h-full min-w-2.5 rounded-full ${ACCENT_GRADIENT}`}
            style={{ width: `${share * 100}%` }}
          />
        )}
      </div>
    </div>
  );
}
