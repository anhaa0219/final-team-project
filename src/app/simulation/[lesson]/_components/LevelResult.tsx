'use client';
import Link from 'next/link';
import { formatMnt, PRICE_MNT } from '@/lib/pricing';
import { LEGALINFO_URL } from '@/lib/questions/legalinfo';
import type { CoveredQuestion } from '@/lib/questionLinks';
import type { SimLevel } from '@/lib/simLevels/types';
import { OUTLINE_BUTTON, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { LevelPassResult } from '../_lib/levelActions';
import { CoveredQuestions } from './CoveredQuestions';
import { CLEAR_OF_BACK } from '../_lib/safeArea';

type LevelResultProps = {
  sim: SimLevel;
  questions: CoveredQuestion[];
  chapterTitle: string;
  isPassed: boolean;
  reason: string;
  timeSeconds: number;
  saveResult: LevelPassResult | null;
  onRetry: () => void;
};

/**
 * After a chapter level: verdict, reason, the rule it practises and where to go next. Sideways on a
 * phone the card fits the screen: the text scrolls on the left, the buttons stay on the right.
 */
export function LevelResult({
  sim,
  questions,
  chapterTitle,
  isPassed,
  reason,
  timeSeconds,
  saveResult,
  onRetry,
}: LevelResultProps) {
  const next = saveResult?.saved ? saveResult.nextLevelId : null;
  return (
    <div
      className={`absolute inset-0 flex items-center-safe justify-center overflow-y-auto overscroll-contain bg-black/50 px-4 py-6 text-white tiny:pr-[max(1rem,env(safe-area-inset-right))] tiny:pb-[max(0.75rem,env(safe-area-inset-bottom))]! ${CLEAR_OF_BACK}`}
      style={{
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <div
        className={`${PANEL} my-auto flex w-full max-w-xl flex-col items-center gap-4 px-5 py-8 sm:gap-5 sm:px-14 sm:py-12 tiny:max-h-full tiny:max-w-3xl tiny:flex-row tiny:items-stretch tiny:p-4`}
      >
        <div className="flex w-full flex-col items-center gap-4 sm:gap-5 tiny:min-h-0 tiny:flex-1 tiny:gap-3 tiny:overflow-y-auto tiny:overscroll-contain">
          <p
            className={`font-display text-center text-4xl font-bold sm:text-6xl tiny:text-4xl ${isPassed ? 'text-brand' : 'text-rose-400'}`}
          >
            {isPassed ? 'Тэнцлээ' : 'Унасан'}
          </p>
          <p className="text-center text-base text-white/80 sm:text-lg tiny:text-base">{reason}</p>
          <p className="text-sm text-white/50">{timeSeconds.toFixed(1)} секунд</p>
          <div className="w-full rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-white/70">
            <a
              href={LEGALINFO_URL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand hover:underline"
            >
              {sim.law.clause ? `Заавал ${sim.law.clause}` : chapterTitle}
            </a>
            <p className="mt-1">{sim.law.text}</p>
          </div>
          <CoveredQuestions questions={questions} showAnswers />
          {isPassed && (
            <p className="text-sm text-white/60">{saveResult?.message ?? 'Үргэлжлүүлж болно.'}</p>
          )}
        </div>
        <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4 tiny:mt-0 tiny:w-2/5 tiny:max-w-60 tiny:shrink-0 tiny:flex-col tiny:justify-center tiny:gap-2">
          <button type="button" onClick={onRetry} className={`${OUTLINE_BUTTON} w-full sm:w-auto`}>
            Дахин оролдох
          </button>
          {next && (
            <Link
              href={`/simulation/${next}`}
              className={`${PRIMARY_BUTTON} w-full text-center sm:w-auto`}
            >
              Дараагийн түвшин →
            </Link>
          )}
          {isPassed && saveResult?.nextLocked && (
            <Link href="/pay" className={`${PRIMARY_BUTTON} w-full text-center sm:w-auto`}>
              Дараагийн түвшин {formatMnt(PRICE_MNT)}-өөр нээгдэнэ →
            </Link>
          )}
          <Link
            href={`/simulation?chapter=${sim.chapter}`}
            className={`${OUTLINE_BUTTON} w-full text-center text-white/70 hover:text-white sm:w-auto`}
          >
            Бүх түвшин
          </Link>
        </div>
      </div>
    </div>
  );
}
