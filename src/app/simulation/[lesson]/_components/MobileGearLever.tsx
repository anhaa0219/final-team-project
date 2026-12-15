'use client';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useHaptics } from '../_hooks/useHaptics';
import { SELECTORS, type Selector } from '../_lib/gearbox';
import { capturePointer } from '../_lib/pointerCapture';

type MobileGearLeverProps = { selector: Selector; onSelect: (selector: Selector) => void };

const NAMES: Record<Selector, string> = {
  P: 'Зогсоол',
  R: 'Ухрах',
  N: 'Сул',
  D: 'Урагшаа',
};

/** Which slot (0 = P … 3 = D) a finger is over, clamped to the lever. */
function slotAt(event: PointerEvent<HTMLDivElement>): number {
  const box = event.currentTarget.getBoundingClientRect();
  const slot = Math.floor(((event.clientY - box.top) / box.height) * SELECTORS.length);
  return Math.max(0, Math.min(SELECTORS.length - 1, slot));
}

/**
 * A vertical automatic gear stick, P at the top and D at the bottom. Put a finger on it and
 * slide up or down, like a real stick; each gear it passes is asked for in turn. On release the
 * knob shows the gear the car is really in (P, R and D only change when stopped).
 */
export function MobileGearLever({ selector, onSelect }: MobileGearLeverProps) {
  const pointerId = useRef<number | null>(null);
  const [dragSlot, setDragSlot] = useState<number | null>(null);
  const buzz = useHaptics();
  const knobSlot = dragSlot ?? SELECTORS.indexOf(selector);

  const moveTo = (slot: number) => {
    if (slot === dragSlot) return;
    setDragSlot(slot);
    buzz();
    onSelect(SELECTORS[slot]);
  };
  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    setDragSlot(null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    const slot = SELECTORS.indexOf(selector) + step;
    if (step === 0 || slot < 0 || slot >= SELECTORS.length) return;
    event.preventDefault();
    onSelect(SELECTORS[slot]);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Араа"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={SELECTORS.length - 1}
      aria-valuenow={SELECTORS.indexOf(selector)}
      aria-valuetext={`${selector} — ${NAMES[selector]}`}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        if (pointerId.current !== null) return;
        pointerId.current = event.pointerId;
        capturePointer(event.currentTarget, event.pointerId);
        setDragSlot(SELECTORS.indexOf(selector));
      }}
      onPointerMove={(event) => {
        if (pointerId.current === event.pointerId) moveTo(slotAt(event));
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      className="pointer-events-auto relative flex w-[calc(var(--ctl)*0.75)] min-w-11 select-none flex-col items-center rounded-full bg-black/25 py-1 ring-1 ring-white/15"
      style={{ touchAction: 'none' }}
    >
      <span
        aria-hidden
        className="absolute inset-y-3 left-1/2 w-1 -translate-x-1/2 rounded-full bg-white/20"
      />
      {SELECTORS.map((option, slot) => (
        <span
          key={option}
          aria-hidden
          className="relative grid h-[max(36px,calc(var(--ctl)*0.55))] w-full place-items-center"
        >
          <span
            className={`grid size-[max(32px,calc(var(--ctl)*0.5))] place-items-center rounded-full font-display text-lg font-black transition-colors ${slot === knobSlot ? 'bg-white text-black shadow-lg ring-2 ring-brand' : 'text-white/80 drop-shadow'}`}
          >
            {option}
          </span>
        </span>
      ))}
    </div>
  );
}
