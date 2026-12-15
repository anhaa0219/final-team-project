'use client';
import { SELECTORS, type Selector } from '../_lib/gearbox';
import { MobileTouchButton } from './MobileTouchButton';

type MobileGearSelectorProps = {
  selector: Selector;
  onSelect: (selector: Selector) => void;
};

const NAMES: Record<Selector, string> = {
  P: 'Зогсоол (P)',
  R: 'Ухрах (R)',
  N: 'Сул (N)',
  D: 'Урагшаа (D)',
};

/** P / R / N / D. The car only takes P, R and D when stopped; the lit button is the real gear. */
export function MobileGearSelector({ selector, onSelect }: MobileGearSelectorProps) {
  return (
    <div className="flex gap-1.5 portrait:flex-col" role="group" aria-label="Араа">
      {SELECTORS.map((option) => (
        <MobileTouchButton
          key={option}
          label={NAMES[option]}
          isActive={selector === option}
          onPress={() => onSelect(option)}
        >
          {option}
        </MobileTouchButton>
      ))}
    </div>
  );
}
