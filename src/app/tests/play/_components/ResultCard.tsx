import Link from 'next/link';
import { WrongAnswer } from '@/app/tests/play/_components/WrongAnswer';
import type { Question } from '@/lib/questions/types';

type ResultCardProps = {
  questions: Question[];
  results: (boolean | undefined)[];
  onRestart: () => void;
  onNewTest?: () => void; // санамсаргүй тест: серверээс шинэ 20 асуулт
  simHref: string | null; // the same chapter in the driving simulation
  simLinks: Record<string, string>; // question id → its simulation level
};

// Зөвхөн хариулсан асуултуудыг дүгнэнэ (дундаас нь эхэлсэн эсвэл эрт дуусгасан байж болно)
export function ResultCard(props: ResultCardProps) {
  const { questions, results, onRestart, onNewTest, simHref, simLinks } = props;
  const answered = questions.flatMap((question, i) => {
    const isCorrect = results[i];
    return isCorrect === undefined ? [] : [{ question, number: i + 1, isCorrect }];
  });
  const correct = answered.filter((item) => item.isCorrect).length;
  const isPerfect = correct > 0 && correct === answered.length;
  const icon = isPerfect ? '🏆' : correct > 0 ? '🚗' : '🚧';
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
              {correct}/{answered.length}
            </b>
            <span className="text-xs text-white/50">зөв</span>
          </div>
        </div>
        <ul className="mb-3.5 grid gap-1.5 text-left">
          {answered.map(({ question, number, isCorrect }) => (
            <li
              key={question.id}
              className={`rounded-xl px-3 py-2 text-sm ${isCorrect ? 'bg-green-500/10 text-green-300' : 'bg-red-500/10 text-red-300'}`}
            >
              {isCorrect ? (
                <>
                  ✅ № {number}: {question.options[question.answer]}
                </>
              ) : (
                <WrongAnswer number={number} question={question} />
              )}
              {simLinks[question.id] && (
                <Link
                  href={simLinks[question.id]}
                  aria-label="Жолоодож үз"
                  title="Жолоодож үз"
                  className="ml-2 whitespace-nowrap text-brand hover:underline"
                >
                  🚗 →
                </Link>
              )}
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
        {onNewTest && (
          <button
            type="button"
            onClick={onNewTest}
            className="mt-2.5 min-h-11 w-full rounded-full border border-brand/70 py-2.5 font-semibold text-brand transition hover:bg-brand/10 hover:text-white"
          >
            Шинэ тест (өөр 20 асуулт) ↻
          </button>
        )}
        {simHref && (
          <Link href={simHref} className="mt-3 block text-sm text-brand hover:underline">
            🚗 Энэ бүлгийг симуляцид жолоодох →
          </Link>
        )}
      </div>
    </div>
  );
}
