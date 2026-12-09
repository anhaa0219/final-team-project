import { CATEGORIES, categoryOf, positionInCategory } from '@/lib/lessons';
import { ArrowCircle } from '@/components/game/ArrowCircle';
import { GRADIENT_TEXT, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { Scenario } from '../_lib/scenarios';
import { ControlsHint } from './ControlsHint';

type BriefingProps = { scenario: Scenario; onStart: () => void };

/** Before the drive: a bordered card with the task, the keys and one big start button. */
export function Briefing({ scenario, onStart }: BriefingProps) {
  const category = CATEGORIES[categoryOf(scenario.lessonNumber)];
  return (
    <div className="absolute inset-0 flex items-center bg-black/30 px-16 text-white">
      <div className={`${PANEL} max-w-lg space-y-6 p-10`}>
        <p className="text-sm uppercase tracking-[0.3em] text-brand">
          {category} · {positionInCategory(scenario.lessonNumber)}/40
        </p>
        <h1 className={`font-display text-5xl font-black ${GRADIENT_TEXT}`}>{scenario.title}</h1>
        <p className="text-lg text-white/80">{scenario.instruction}</p>
        <p className="text-sm text-white/60">
          Хурдны хязгаар {scenario.speedLimit} км/ц · Хугацаа {scenario.timeLimit} с
        </p>
        <ControlsHint />
        <button
          type="button"
          autoFocus
          onClick={onStart}
          className="group inline-flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          <span className={`${PRIMARY_BUTTON} text-lg`}>Эхлэх</span>
          <ArrowCircle />
        </button>
      </div>
    </div>
  );
}
