import Link from 'next/link';
import { LEGALINFO_URL } from '@/lib/questions/legalinfo';

type AnswerFeedbackProps = {
  isCorrect: boolean;
  correctNumber: number;
  explanation: string;
  tip?: string;
  canReplay: boolean;
  rule?: string;
  isLast: boolean;
  driveHref?: string; // this question's simulation level, if it has one
  onReplay: () => void;
  onNext: () => void;
};

export function AnswerFeedback(props: AnswerFeedbackProps) {
  const { isCorrect, correctNumber, explanation, tip, rule, isLast, canReplay, driveHref } = props;
  const { onReplay, onNext } = props;
  return (
    <div>
      <p
        className={`mb-2 font-display text-2xl font-black ${isCorrect ? 'text-green-400' : 'text-red-400'}`}
      >
        {isCorrect ? '✅ Зөв!' : `❌ Буруу. Зөв хариулт: ${correctNumber}`}
      </p>
      <p className="mb-2.5 leading-relaxed text-white/85">{explanation}</p>
      <a
        href={LEGALINFO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mb-2.5 block text-sm font-semibold text-brand underline underline-offset-4 hover:text-white"
      >
        📖 Эх сурвалж: ЗХД{rule ? `-ийн ${rule}-р заалт` : ''} (legalinfo.mn)
      </a>
      {driveHref && (
        <Link
          href={driveHref}
          className="mb-3.5 flex items-center justify-center gap-2 rounded-full border border-brand/70 py-2.5 text-sm font-semibold text-brand transition hover:bg-brand/10 hover:text-white"
        >
          🚗 Жолоодож үз
        </Link>
      )}
      {tip && (
        <p className="mb-3.5 rounded-xl border-l-4 border-brand bg-brand/10 px-3 py-2 text-sm text-white/85">
          💡 {tip}
        </p>
      )}
      <div className={`grid gap-2 ${canReplay ? 'grid-cols-[1fr_1.6fr]' : 'grid-cols-1'}`}>
        {canReplay && (
          <button
            type="button"
            onClick={onReplay}
            className="rounded-full border border-brand/70 py-3 font-semibold text-brand transition hover:bg-brand/10 hover:text-white"
          >
            ↻ Дахин үзэх
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          className="rounded-full bg-gradient-to-r from-brand to-brand-hot py-3 font-semibold text-black shadow-[0_0_24px_rgba(255,196,0,0.35)] transition hover:brightness-110"
        >
          {isLast ? 'Үр дүнг харах 🏁' : 'Дараагийнх →'}
        </button>
      </div>
    </div>
  );
}
