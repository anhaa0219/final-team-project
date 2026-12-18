import type { CoveredQuestion } from '@/lib/questionLinks';
import type { SimLevel } from '@/lib/simLevels/types';
import { GRADIENT_TEXT, PANEL } from '@/lib/ui';
import type { RouteSketch as Sketch } from '../_lib/routeSketch';
import { ControlsHint } from './ControlsHint';
import { CoveredQuestions } from './CoveredQuestions';
import { ParkingSketch } from './parking/ParkingSketch';
import { RouteSketch } from './RouteSketch';
import { StartButton } from './StartButton';
import { CLEAR_OF_BACK } from '../_lib/safeArea';

type LevelBriefingProps = {
  sim: SimLevel;
  chapterTitle: string;
  levelsInChapter: number;
  sketch: Sketch;
  questions: CoveredQuestion[];
  onStart: () => void;
};

/**
 * Before a chapter level: chapter and position, the task, a sketch of the route, the keys. On
 * phones the card fits the screen and only the text scrolls, so Эхлэх is always in view (and its
 * focus never scrolls the task away). Sideways, the sketch and Эхлэх sit in a right column.
 */
export function LevelBriefing({
  sim,
  chapterTitle,
  levelsInChapter,
  sketch,
  questions,
  onStart,
}: LevelBriefingProps) {
  const picture = sim.parking ? (
    <ParkingSketch lot={sim.parking} />
  ) : (
    <RouteSketch sketch={sketch} />
  );
  return (
    <div
      className={`absolute inset-0 flex items-center-safe overflow-y-auto overscroll-contain bg-black/30 px-4 py-6 text-white sm:px-16 sm:py-8 tiny:pr-[max(1rem,env(safe-area-inset-right))] tiny:pb-[max(0.75rem,env(safe-area-inset-bottom))]! ${CLEAR_OF_BACK}`}
      style={{
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <div
        className={`${PANEL} my-auto flex w-full max-w-2xl flex-col space-y-4 p-5 sm:space-y-6 sm:p-10 max-sm:max-h-full tiny:max-h-full tiny:max-w-3xl tiny:flex-row tiny:gap-5 tiny:space-y-0 tiny:p-4`}
      >
        <div className="min-h-0 space-y-4 overflow-y-auto overscroll-contain sm:space-y-6 tiny:flex-1 tiny:space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-brand sm:text-sm">
            {chapterTitle} • {sim.position}/{levelsInChapter}
          </p>
          <h1
            className={`font-display text-3xl font-black wrap-anywhere sm:text-5xl tiny:text-3xl ${GRADIENT_TEXT}`}
          >
            {sim.title}
          </h1>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:gap-6">
            <p className="flex-1 text-base text-white/80 sm:text-lg tiny:text-base">{sim.task}</p>
            <div className="shrink-0 tiny:hidden">{picture}</div>
          </div>
          <CoveredQuestions questions={questions} showAnswers={false} />
          <ControlsHint />
        </div>
        <div className="tiny:flex tiny:shrink-0 tiny:flex-col tiny:items-center tiny:justify-between tiny:gap-3">
          <div className="hidden tiny:block tiny:*:size-28">{picture}</div>
          <StartButton onStart={onStart} />
        </div>
      </div>
    </div>
  );
}
