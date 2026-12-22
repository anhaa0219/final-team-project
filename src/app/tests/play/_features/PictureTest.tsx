'use client';

import { useRouter } from 'next/navigation';
import { AnswerCircles } from '@/components/test/AnswerCircles';
import { AnswerFeedback } from '@/app/tests/play/_components/AnswerFeedback';
import { QuestionPanel } from '@/components/test/QuestionPanel';
import { ResultCard } from '@/app/tests/play/_components/ResultCard';
import { TestFooter } from '@/app/tests/play/_components/TestFooter';
import { TestHeader } from '@/components/test/TestHeader';
import { usePictureTest } from '@/app/tests/play/_hooks/usePictureTest';
import { saveSolved } from '@/app/tests/play/_lib/actions';
import { hasScene, type Question } from '@/lib/questions/types';
import { PANEL } from '@/lib/ui';

type PictureTestProps = {
  title: string;
  questions: Question[];
  startIndex: number;
  back: { href: string; label: string };
  simHref: string | null;
  simLinks: Record<string, string>; // question id → its simulation level
  isRandom: boolean; // санамсаргүй 20 тест: төгсгөлд «Шинэ тест» товч, ахиц тоолохгүй
};

export function PictureTest(props: PictureTestProps) {
  const { title, questions, startIndex, back, simHref, simLinks, isRandom } = props;
  const router = useRouter();
  const { canvasRef, secondsLeft, question, index, total, picked, results, isOver, ...actions } =
    usePictureTest(questions, startIndex);
  const isScene = hasScene(question);

  // 800 тестийн дасгалд зөв хариулсан асуултыг «дууссан» болгоно (сервер дахин шалгана).
  // Санамсаргүй 20 тест бол шалгалт: ахицад тоолохгүй.
  const pickOption = (option: number) => {
    const isFirstPick = picked === null;
    actions.pickOption(option);
    if (isRandom || !isFirstPick || option !== question.answer) return;
    saveSolved({ questionId: question.id, picked: option }).catch((error: unknown) =>
      console.error('saveSolved failed', error),
    );
  };

  return (
    <div className="relative min-h-0 flex-1">
      <main className="h-full overflow-y-auto px-4 pb-8 tiny:pt-3 sm:px-6 md:px-16">
        <div className="mx-auto max-w-3xl space-y-4">
          <TestHeader topic={title} number={index + 1} total={total} secondsLeft={secondsLeft} />
          <QuestionPanel
            question={question}
            canvasRef={canvasRef}
            phaseText={picked === null ? '👀 Нөхцөл байдал' : '✅ Зөв хөдөлгөөн'}
            hasScene={isScene}
            showHint={isScene && !('driver' in question.camera)}
          />
          <AnswerCircles
            count={question.options.length}
            picked={picked}
            answer={question.answer}
            onPick={pickOption}
          />
          {picked !== null && (
            <div className={`${PANEL} p-5`}>
              <AnswerFeedback
                isCorrect={picked === question.answer}
                correctNumber={question.answer + 1}
                explanation={question.explanation}
                tip={question.tip}
                canReplay={isScene}
                rule={question.rule}
                isLast={index === total - 1}
                driveHref={simLinks[question.id]}
                onReplay={actions.replayAnswer}
                onNext={actions.goNext}
              />
            </div>
          )}
          <TestFooter backHref={back.href} backLabel={back.label} onClose={actions.finish} />
        </div>
      </main>
      {isOver && (
        <ResultCard
          questions={questions}
          results={results}
          onRestart={actions.restart}
          simHref={simHref}
          simLinks={simLinks}
          onNewTest={isRandom ? () => router.refresh() : undefined}
        />
      )}
    </div>
  );
}
