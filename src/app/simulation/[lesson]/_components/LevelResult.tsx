'use client';
import Link from 'next/link';
import { LEGALINFO_URL } from '@/lib/questions/legalinfo';
import type { SimLevel } from '@/lib/simLevels/types';
import { OUTLINE_BUTTON, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { LevelPassResult } from '../_lib/levelActions';

type LevelResultProps = {
  sim: SimLevel;
  chapterTitle: string;
  isPassed: boolean;
  reason: string;
  timeSeconds: number;
  saveResult: LevelPassResult | null;
  onRetry: () => void;
};

/** After a chapter level: verdict, reason, the rule it practises and where to go next. */
export function LevelResult({
  sim,
  chapterTitle,
  isPassed,
  reason,
  timeSeconds,
  saveResult,
  onRetry,
}: LevelResultProps) {
  const next = saveResult?.saved ? saveResult.nextLevelId : null;
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
      <div className={`${PANEL} flex max-w-xl flex-col items-center gap-5 px-14 py-12`}>
        <p
          className={`font-display text-6xl font-bold ${isPassed ? 'text-brand' : 'text-rose-400'}`}
        >
          {isPassed ? 'Тэнцлээ' : 'Тэнцсэнгүй'}
        </p>
        <p className="text-center text-lg text-white/80">{reason}</p>
        <p className="text-sm text-white/50">{timeSeconds.toFixed(1)} секунд</p>
        <div className="w-full rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-white/70">
          <a
            href={LEGALINFO_URL}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-brand hover:underline"
          >
            {sim.law.clause ? `ЗХД ${sim.law.clause}` : chapterTitle}
          </a>
          <p className="mt-1">{sim.law.text}</p>
        </div>
        {isPassed && (
          <p className="text-sm text-white/60">{saveResult?.message ?? 'Хадгалж байна…'}</p>
        )}
        <div className="mt-2 flex gap-4">
          <button type="button" onClick={onRetry} className={OUTLINE_BUTTON}>
            Дахин оролдох
          </button>
          {next && (
            <Link href={`/simulation/${next}`} className={PRIMARY_BUTTON}>
              Дараагийн түвшин →
            </Link>
          )}
          <Link
            href={`/simulation?chapter=${sim.chapter}`}
            className={`${OUTLINE_BUTTON} text-white/70 hover:text-white`}
          >
            Бүх түвшин
          </Link>
        </div>
      </div>
    </div>
  );
}
