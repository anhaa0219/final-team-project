'use client';
import Link from 'next/link';
import { formatMnt, PRICE_MNT } from '@/lib/pricing';
import { OUTLINE_BUTTON, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { LevelPassResult } from '../_lib/levelActions';
import { CLEAR_OF_BACK } from '../_lib/safeArea';

type ResultPanelProps = {
  isPassed: boolean;
  reason: string;
  timeSeconds: number;
  saveResult: LevelPassResult | null;
  onRetry: () => void;
};

/** Bordered result card over the blurred scene: verdict, reason, time, actions. */
export function ResultPanel({
  isPassed,
  reason,
  timeSeconds,
  saveResult,
  onRetry,
}: ResultPanelProps) {
  const next = saveResult?.nextLevelId ?? null;
  return (
    <div
      className={`absolute inset-0 flex items-center-safe justify-center overflow-y-auto overscroll-contain bg-black/50 px-4 py-6 text-white ${CLEAR_OF_BACK}`}
      style={{
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <div
        className={`${PANEL} my-auto flex w-full max-w-lg flex-col items-center gap-4 px-5 py-8 sm:gap-6 sm:px-14 sm:py-12`}
      >
        <p
          className={`text-center text-4xl font-bold sm:text-6xl ${isPassed ? 'font-display text-brand' : 'font-display text-rose-400'}`}
        >
          {isPassed ? 'Тэнцлээ' : 'Унасан'}
        </p>
        <p className="max-w-md text-center text-base text-white/80 sm:text-lg">{reason}</p>
        <p className="text-sm text-white/50">{timeSeconds.toFixed(1)} секунд</p>
        {isPassed && (
          <p className="text-sm text-white/60">{saveResult?.message ?? 'Үргэлжлүүлж болно.'}</p>
        )}
        <div className="mt-2 flex w-full flex-col gap-3 sm:mt-4 sm:w-auto sm:flex-row sm:gap-4">
          <button type="button" onClick={onRetry} className={`${OUTLINE_BUTTON} w-full sm:w-auto`}>
            Дахин оролдох
          </button>
          {isPassed && next && saveResult?.saved && (
            <Link
              href={`/simulation/${next}`}
              className={`${PRIMARY_BUTTON} w-full text-center sm:w-auto`}
            >
              Дараагийн шат →
            </Link>
          )}
          {isPassed && saveResult?.nextLocked && (
            <Link href="/pay" className={`${PRIMARY_BUTTON} w-full text-center sm:w-auto`}>
              Дараагийн түвшин {formatMnt(PRICE_MNT)}-өөр нээгдэнэ →
            </Link>
          )}
          <Link
            href="/simulation?chapter=0"
            className={`${OUTLINE_BUTTON} w-full text-center text-white/70 hover:text-white sm:w-auto`}
          >
            Бүх шат
          </Link>
        </div>
      </div>
    </div>
  );
}
