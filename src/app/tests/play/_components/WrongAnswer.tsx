import type { Question } from '@/lib/questions/types';

type WrongAnswerProps = { number: number; question: Question };

// Үр дүнгийн картын буруу хариулсан мөр: асуулт ба зөв хариулт
export function WrongAnswer({ number, question }: WrongAnswerProps) {
  return (
    <>
      <span className="block text-white/80">
        ❌ № {number}: {question.question}
      </span>
      <span className="mt-1 block text-green-300">
        Зөв хариулт ({question.answer + 1}): {question.options[question.answer]}
      </span>
    </>
  );
}
