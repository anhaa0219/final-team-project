'use client';
import { useHaptics } from '../_hooks/useHaptics';
import { SELECTORS, type Selector } from '../_lib/gearbox';

type MobileGearLeverProps = { selector: Selector; onSelect: (selector: Selector) => void };

const NAMES: Record<Selector, string> = {
  P: 'Зогсоол (P)',
  R: 'Ухрах (R)',
  N: 'Сул (N)',
  D: 'Урагшаа (D)',
};

/**
 * A vertical automatic lever, P at the top and D at the bottom. Tap a letter; the round knob
 * sits on the gear the car is really in (P, R and D only change when stopped).
 */
export function MobileGearLever({ selector, onSelect }: MobileGearLeverProps) {
  const buzz = useHaptics();
  return (
    <div
      role="group"
      aria-label="Араа"
      className="pointer-events-auto flex w-[calc(var(--ctl)*0.75)] min-w-11 flex-col items-center rounded-full bg-black/25 py-1 ring-1 ring-white/15"
      style={{ touchAction: 'manipulation' }}
    >
      {SELECTORS.map((option) => (
        <button
          key={option}
          type="button"
          aria-label={NAMES[option]}
          aria-pressed={selector === option}
          onClick={() => {
            buzz();
            onSelect(option);
          }}
          className="grid h-[max(36px,calc(var(--ctl)*0.55))] w-full place-items-center"
        >
          <span
            className={`grid size-[max(32px,calc(var(--ctl)*0.5))] place-items-center rounded-full font-display text-lg font-black ${selector === option ? 'bg-white text-black shadow-lg ring-2 ring-brand' : 'text-white/80 drop-shadow'}`}
          >
            {option}
          </span>
        </button>
      ))}
    </div>
  );
}
