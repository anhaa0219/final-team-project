import { auth } from '@clerk/nextjs/server';
import { passedCount, TOTAL_LEVELS } from '@/lib/levels';
import { getPassedLessons } from '@/lib/progress';
import { ACCENT_GRADIENT, GRADIENT_TEXT } from '@/lib/ui';

/**
 * Glowing milestone card: "7 / 20 түвшин", percent and a glowing bar. Read per request, so it
 * sits behind a Suspense boundary. The turning border and glow live in globals.css.
 */
export async function ProgressCount() {
  const { userId } = await auth();
  if (!userId) return null;
  const passed = await getPassedLessons(userId);
  const done = passedCount(passed);
  const percent = Math.round((done / TOTAL_LEVELS) * 100);
  return (
    <div className="milestone-glow w-full max-w-sm rounded-3xl">
      <div aria-hidden className="milestone-aura" />
      <div className="milestone-ring space-y-2 px-4 py-3 sm:tall:space-y-3 sm:tall:px-5 sm:tall:py-4">
        <div className="hidden items-baseline justify-between sm:tall:flex">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Ахиц</p>
          <p className="font-display text-xl font-black tabular-nums text-white">{percent}%</p>
        </div>
        <p className="flex items-baseline gap-2">
          <span
            className={`whitespace-nowrap font-display text-3xl font-black tabular-nums leading-none sm:tall:text-5xl ${GRADIENT_TEXT}`}
          >
            {done} / {TOTAL_LEVELS}
          </span>
          <span className="text-sm text-white/60">түвшин</span>
          <span className="ml-auto font-display text-lg font-black tabular-nums sm:tall:hidden">
            {percent}%
          </span>
        </p>
        <div
          role="progressbar"
          aria-label="Түвшний ахиц"
          aria-valuemin={0}
          aria-valuemax={TOTAL_LEVELS}
          aria-valuenow={done}
          aria-valuetext={`${done} / ${TOTAL_LEVELS} түвшин`}
          className="h-2.5 w-full rounded-full bg-white/15 ring-1 ring-white/10"
        >
          {percent > 0 && (
            <div
              className={`brand-shine h-full rounded-full ${ACCENT_GRADIENT} shadow-[0_0_16px_rgba(255,196,0,0.6)]`}
              style={{ width: `${percent}%` }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
