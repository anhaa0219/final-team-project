'use client';

import { AnswerCircles } from '@/app/tests/play/_components/AnswerCircles';
import { AnswerFeedback } from '@/app/tests/play/_components/AnswerFeedback';
import { QuestionPanel } from '@/app/tests/play/_components/QuestionPanel';
import { ResultCard } from '@/app/tests/play/_components/ResultCard';
import { TestFooter } from '@/app/tests/play/_components/TestFooter';
import { TestHeader } from '@/app/tests/play/_components/TestHeader';
import { usePictureTest } from '@/app/tests/play/_hooks/usePictureTest';
import type { Question } from '@/app/tests/_lib/types';
import { PANEL } from '@/lib/ui';

type PictureTestProps = { title: string; questions: Question[] };

export function PictureTest({ title, questions }: PictureTestProps) {
  const { canvasRef, secondsLeft, question, index, total, picked, results, isOver, ...actions } =
    usePictureTest(questions);

  return (
    <div className="relative min-h-0 flex-1">
      <main className="h-full overflow-y-auto px-4 pb-8 sm:px-6 md:px-16">
        <div className="mx-auto max-w-3xl space-y-4">
          <TestHeader topic={title} number={index + 1} total={total} secondsLeft={secondsLeft} />
          <QuestionPanel
            question={question}
            canvasRef={canvasRef}
            phaseText={picked === null ? '👀 Нөхцөл байдал' : '✅ Зөв хөдөлгөөн'}
            showHint={!('driver' in question.camera)}
          />
          <AnswerCircles
            count={question.options.length}
            picked={picked}
            answer={question.answer}
            onPick={actions.pickOption}
          />
          {picked !== null && (
            <div className={`${PANEL} p-5`}>
              <AnswerFeedback
                isCorrect={picked === question.answer}
                correctNumber={question.answer + 1}
                explanation={question.explanation}
                tip={question.tip}
                rule={question.rule}
                isLast={index === total - 1}
                onReplay={actions.replayAnswer}
                onNext={actions.goNext}
              />
            </div>
          )}
          <TestFooter onClose={actions.finish} />
        </div>
      </main>
      {isOver && <ResultCard questions={questions} results={results} onRestart={actions.restart} />}
    </div>
  );
}
