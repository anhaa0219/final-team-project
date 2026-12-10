import { ArrowCircle } from '@/components/game/ArrowCircle';
import type { Level } from '@/lib/levels';
import { GRADIENT_TEXT, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import type { RouteSketch as Sketch } from '../_lib/routeSketch';
import { ControlsHint } from './ControlsHint';
import { RouteSketch } from './RouteSketch';

type LevelBriefingProps = {
  level: Level;
  chapterTitle: string;
  levelsInChapter: number;
  sketch: Sketch;
  onStart: () => void;
};

/** Before a chapter level: chapter and position, the task, a sketch of the route, the keys. */
export function LevelBriefing({
  level,
  chapterTitle,
  levelsInChapter,
  sketch,
  onStart,
}: LevelBriefingProps) {
  const sim = level.sim;
  if (!sim) return null;
  return (
    <div className="absolute inset-0 flex items-center bg-black/30 px-16 text-white">
      <div className={`${PANEL} max-w-2xl space-y-6 p-10`}>
        <p className="text-sm uppercase tracking-[0.3em] text-brand">
          {chapterTitle} · {level.position}/{levelsInChapter}
        </p>
        <h1 className={`font-display text-5xl font-black ${GRADIENT_TEXT}`}>{sim.title}</h1>
        <div className="flex items-start gap-6">
          <p className="flex-1 text-lg text-white/80">{sim.task}</p>
          <RouteSketch sketch={sketch} />
        </div>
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
