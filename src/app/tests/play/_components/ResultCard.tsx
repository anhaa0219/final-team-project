import type { Question } from '@/app/tests/_lib/types';

type ResultCardProps = {
  questions: Question[];
  results: boolean[];
  onRestart: () => void;
};

export function ResultCard({ questions, results, onRestart }: ResultCardProps) {
  const correct = results.filter(Boolean).length;
  const icon = correct === questions.length ? '🏆' : correct > 0 ? '🚗' : '🚧';
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-black/75 p-4">
      <div className="max-h-full w-full max-w-md overflow-auto rounded-3xl border border-brand/50 bg-ink p-6 text-center shadow-[0_0_40px_rgba(255,196,0,0.2)]">
        <div className="mb-1 text-5xl">{icon}</div>
        <h1 className="mb-4 font-display text-3xl font-black">Тест дууслаа!</h1>
        <div className="mb-3.5 grid grid-cols-2 gap-2">
          <div className="grid rounded-2xl border border-brand/30 bg-brand/10 py-3">
            <b className="font-display text-3xl text-brand">{correct * 100}</b>
            <span className="text-xs text-white/50">оноо</span>
          </div>
          <div className="grid rounded-2xl border border-brand/30 bg-brand/10 py-3">
            <b className="font-display text-3xl text-brand">
              {correct}/{questions.length}
            </b>
            <span className="text-xs text-white/50">зөв</span>
          </div>
        </div>
        <ul className="mb-3.5 grid gap-1.5 text-left">
          {questions.map((question, i) => (
            <li
              key={question.id}
              className={`rounded-xl px-3 py-2 text-sm ${results[i] ? 'bg-green-500/10 text-green-300' : 'bg-red-500/10 text-red-300'}`}
            >
              {results[i] ? '✅' : '❌'} № {i + 1}: {question.options[question.answer]}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onRestart}
          className="brand-shine w-full rounded-full bg-gradient-to-r from-brand to-brand-hot py-3 font-semibold text-black shadow-[0_0_24px_rgba(255,196,0,0.35)] transition hover:brightness-110"
        >
          Дахин өгөх ↻
        </button>
      </div>
    </div>
  );
}
