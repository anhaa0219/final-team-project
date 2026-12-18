import type { CoveredQuestion } from '@/lib/questionLinks';

type CoveredQuestionsProps = { questions: CoveredQuestion[]; showAnswers: boolean };

/**
 * The test questions this level teaches; after the drive also their right answer and why. Sideways
 * on a phone the card column around it scrolls, so the list drops its own scroll box there.
 */
export function CoveredQuestions({ questions, showAnswers }: CoveredQuestionsProps) {
  if (questions.length === 0) return null;
  return (
    <div className="w-full rounded-2xl border border-white/10 bg-black/30 p-4 text-left text-sm text-white/75">
      <p className="mb-2 text-xs uppercase tracking-[0.2em] text-brand">Тестийн асуулт</p>
      <ul className="max-h-48 space-y-3 overflow-y-auto pr-1 tiny:max-h-none">
        {questions.map((question) => (
          <li key={question.id}>
            <p>
              <span className="font-semibold text-white">{question.id}</span> — {question.text}
            </p>
            {showAnswers && (
              <>
                <p className="mt-1 font-semibold text-brand">Зөв хариулт: {question.answer}</p>
                <p className="mt-0.5 text-white/60">{question.explanation}</p>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
