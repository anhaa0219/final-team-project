'use client';
import Link from 'next/link';
import { OUTLINE_BUTTON, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { LevelPassResult } from '../_lib/levelActions';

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
    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
      <div className={`${PANEL} flex flex-col items-center gap-6 px-14 py-12`}>
        <p
          className={`text-6xl font-bold ${isPassed ? 'font-display text-brand' : 'font-display text-rose-400'}`}
        >
          {isPassed ? 'Тэнцлээ' : 'Тэнцсэнгүй'}
        </p>
        <p className="max-w-md text-center text-lg text-white/80">{reason}</p>
        <p className="text-sm text-white/50">{timeSeconds.toFixed(1)} секунд</p>
        {isPassed && (
          <p className="text-sm text-white/60">{saveResult?.message ?? 'Хадгалж байна…'}</p>
        )}
        <div className="mt-4 flex gap-4">
          <button type="button" onClick={onRetry} className={OUTLINE_BUTTON}>
            Дахин оролдох
          </button>
          {isPassed && next && saveResult?.saved && (
            <Link href={`/simulation/${next}`} className={PRIMARY_BUTTON}>
              Дараагийн хичээл →
            </Link>
          )}
          <Link
            href="/simulation?chapter=0"
            className={`${OUTLINE_BUTTON} text-white/70 hover:text-white`}
          >
            Бүх хичээл
          </Link>
        </div>
      </div>
    </div>
  );
}
