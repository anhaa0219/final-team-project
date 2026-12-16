import { ArrowCircle } from '@/components/game/ArrowCircle';
import type { CoveredQuestion } from '@/lib/questionLinks';
import type { SimLevel } from '@/lib/simLevels/types';
import { GRADIENT_TEXT, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { RouteSketch as Sketch } from '../_lib/routeSketch';
import { ControlsHint } from './ControlsHint';
import { CoveredQuestions } from './CoveredQuestions';
import { ParkingSketch } from './parking/ParkingSketch';
import { RouteSketch } from './RouteSketch';
import { CLEAR_OF_BACK } from '../_lib/safeArea';

type LevelBriefingProps = {
  sim: SimLevel;
  chapterTitle: string;
  levelsInChapter: number;
  sketch: Sketch;
  questions: CoveredQuestion[];
  onStart: () => void;
};

/** Before a chapter level: chapter and position, the task, a sketch of the route, the keys. */
export function LevelBriefing({
  sim,
  chapterTitle,
  levelsInChapter,
  sketch,
  questions,
  onStart,
}: LevelBriefingProps) {
  return (
    <div
      className={`absolute inset-0 flex items-center-safe overflow-y-auto overscroll-contain bg-black/30 px-4 py-6 text-white sm:px-16 sm:py-8 ${CLEAR_OF_BACK}`}
      style={{
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className={`${PANEL} my-auto w-full max-w-2xl space-y-4 p-5 sm:space-y-6 sm:p-10`}>
        <p className="text-xs uppercase tracking-[0.3em] text-brand sm:text-sm">
          {chapterTitle} • {sim.position}/{levelsInChapter}
        </p>
        <h1 className={`font-display text-3xl font-black sm:text-5xl ${GRADIENT_TEXT}`}>
          {sim.title}
        </h1>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:gap-6">
          <p className="flex-1 text-base text-white/80 sm:text-lg">{sim.task}</p>
          {sim.parking ? <ParkingSketch lot={sim.parking} /> : <RouteSketch sketch={sketch} />}
        </div>
        <CoveredQuestions questions={questions} showAnswers={false} />
        <ControlsHint />
        <button
          type="button"
          autoFocus
          onClick={onStart}
          className="group inline-flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          <span className={`${PRIMARY_BUTTON} text-base sm:text-lg`}>Эхлэх</span>
          <ArrowCircle />
        </button>
      </div>
    </div>
  );
}
