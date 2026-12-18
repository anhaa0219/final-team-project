import { GRADIENT_TEXT, PANEL } from '@/lib/ui';
import type { Scenario } from '../_lib/scenarios';
import { ControlsHint } from './ControlsHint';
import { StartButton } from './StartButton';
import { CLEAR_OF_BACK } from '../_lib/safeArea';

type BriefingProps = { scenario: Scenario; onStart: () => void };

/**
 * Before the drive: a bordered card with the task, the keys and one big start button. On short
 * screens (phones in landscape) the card fits the screen: the task sits left, the controls and
 * start right; only the text scrolls, so start never falls below the screen.
 */
export function Briefing({ scenario, onStart }: BriefingProps) {
  return (
    <div
      className={`absolute inset-0 flex items-center-safe overflow-y-auto overscroll-contain bg-black/30 px-4 py-6 text-white sm:px-16 sm:py-8 tiny:pr-[max(1rem,env(safe-area-inset-right))] ${CLEAR_OF_BACK}`}
      style={{
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
    >
      <div
        className={`${PANEL} my-auto w-full max-w-lg space-y-4 p-5 sm:space-y-6 sm:p-10 tiny:flex tiny:max-h-full tiny:max-w-3xl tiny:gap-5 tiny:space-y-0 tiny:p-4`}
      >
        <div className="space-y-3 tiny:min-h-0 tiny:flex-1 tiny:overflow-y-auto tiny:overscroll-contain">
          <p className="text-xs uppercase tracking-[0.3em] text-brand sm:text-sm">
            Үндсэн сургалт № {scenario.lessonNumber}/5
          </p>
          <h1
            className={`font-display text-3xl font-black wrap-anywhere sm:text-5xl tiny:text-3xl ${GRADIENT_TEXT}`}
          >
            {scenario.title}
          </h1>
          <p className="text-base text-white/80 sm:text-lg tiny:text-base">
            {scenario.instruction}
          </p>
          <p className="text-sm text-white/60">
            Хурдны хязгаар {scenario.speedLimit} км/ц • Хугацаа {scenario.timeLimit} с
          </p>
        </div>
        <div className="space-y-4 tiny:flex tiny:min-h-0 tiny:flex-[1.4] tiny:flex-col tiny:gap-3 tiny:space-y-0">
          <div className="tiny:min-h-0 tiny:overflow-y-auto tiny:overscroll-contain">
            <ControlsHint />
          </div>
          <StartButton onStart={onStart} className="tiny:shrink-0 tiny:self-start" />
        </div>
      </div>
    </div>
  );
}
