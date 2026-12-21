'use client';

import { useEffect, useRef, useState } from 'react';
import { AnswerCircles } from '@/components/test/AnswerCircles';
import { QuestionPanel } from '@/components/test/QuestionPanel';
import { TestHeader } from '@/components/test/TestHeader';
import { hasScene, type Question } from '@/lib/questions/types';
import { PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import { PlacementResult } from '../_components/PlacementResult';
import { usePlacementExam } from '../_hooks/usePlacementExam';
import { type FinishResult, finishPlacement } from '../_lib/actions';

type PlacementExamProps = { questions: Question[] };

/** The 20 questions without answers; when it is over the picks go to the server to be graded. */
export function PlacementExam({ questions }: PlacementExamProps) {
  const { canvasRef, secondsLeft, question, index, total, answers, isOver, pickOption } =
    usePlacementExam(questions);
  const [result, setResult] = useState<FinishResult | null>(null);
  const hasSubmitted = useRef(false);
  const isScene = hasScene(question);

  // Sets state only after the server answers (never synchronously inside the effect below)
  const sendAnswers = async () => {
    try {
      setResult(await finishPlacement({ answers }));
    } catch (error) {
      console.error('finishPlacement call failed', error);
      setResult({ saved: false, message: 'Хадгалж чадсангүй. Дахин оролдоно уу.' });
    }
  };

  useEffect(() => {
    if (!isOver || hasSubmitted.current) return;
    hasSubmitted.current = true;
    void sendAnswers();
  });

  return (
    <div className="relative min-h-0 flex-1">
      <main className="h-full overflow-y-auto px-4 pb-8 tiny:pt-3 sm:px-6 md:px-16">
        <div className="mx-auto max-w-3xl space-y-4">
          <TestHeader
            topic="Түвшин тогтоох тест"
            number={index + 1}
            total={total}
            secondsLeft={secondsLeft}
          />
          <QuestionPanel
            question={question}
            canvasRef={canvasRef}
            phaseText="👀 Нөхцөл байдал"
            hasScene={isScene}
            showHint={isScene && !('driver' in question.camera)}
          />
          <AnswerCircles
            count={question.options.length}
            picked={null}
            answer={-1}
            onPick={pickOption}
          />
          <p className="text-center text-xs text-white/45">
            Хариултаа сонгоход дараагийн асуулт гарна. Буцаж засах боломжгүй.
          </p>
        </div>
      </main>
      {isOver && (
        <div className="absolute inset-0 z-10 grid place-items-center overflow-y-auto bg-black/80 p-4">
          {result?.saved ? (
            <PlacementResult correct={result.correct} total={total} />
          ) : (
            <div className={`${PANEL} grid max-w-sm gap-4 p-6 text-center`}>
              <p className="text-white/80">{result ? result.message : 'Дүнг тооцож байна…'}</p>
              {result && (
                <button type="button" onClick={sendAnswers} className={PRIMARY_BUTTON}>
                  Дахин илгээх
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
