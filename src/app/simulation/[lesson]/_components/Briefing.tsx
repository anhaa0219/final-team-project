import { ArrowCircle } from '@/components/game/ArrowCircle';
import { GRADIENT_TEXT, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { Scenario } from '../_lib/scenarios';
import { ControlsHint } from './ControlsHint';
import { BELOW_BACK_BUTTON } from '../_lib/safeArea';

type BriefingProps = { scenario: Scenario; onStart: () => void };

/**
 * Before the drive: a bordered card with the task, the keys and one big start button. On short
 * screens (phones in landscape) the task sits left, the controls and start right, so no scrolling.
 */
export function Briefing({ scenario, onStart }: BriefingProps) {
  return (
    <div
      className="absolute inset-0 flex items-center-safe overflow-y-auto overscroll-contain bg-black/30 px-4 py-6 text-white sm:px-16 sm:py-8"
      style={{
        paddingTop: BELOW_BACK_BUTTON,
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
    >
      <div
        className={`${PANEL} my-auto w-full max-w-lg space-y-4 p-5 sm:space-y-6 sm:p-10 [@media(max-height:480px)]:grid [@media(max-height:480px)]:max-w-3xl [@media(max-height:480px)]:grid-cols-[1fr_1.4fr] [@media(max-height:480px)]:gap-x-5 [@media(max-height:480px)]:space-y-0 [@media(max-height:480px)]:p-4`}
      >
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.3em] text-brand sm:text-sm">
            Үндсэн сургалт № {scenario.lessonNumber}/5
          </p>
          <h1
            className={`font-display text-3xl font-black sm:text-5xl [@media(max-height:480px)]:text-3xl ${GRADIENT_TEXT}`}
          >
            {scenario.title}
          </h1>
          <p className="text-base text-white/80 sm:text-lg [@media(max-height:480px)]:text-base">
            {scenario.instruction}
          </p>
          <p className="text-sm text-white/60">
            Хурдны хязгаар {scenario.speedLimit} км/ц • Хугацаа {scenario.timeLimit} с
          </p>
        </div>
        <div className="space-y-4 [@media(max-height:480px)]:space-y-3">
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
    </div>
  );
}
