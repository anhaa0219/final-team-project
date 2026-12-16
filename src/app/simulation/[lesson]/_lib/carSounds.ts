// Which engine each car has, and the recordings it plays (sources: public/CREDITS.md).
import type { StreetCarModel } from '@/components/scene/streetCars';
import type { PowertrainKind } from './powertrain';

/** A seamless recording at one steady engine speed. `seconds` is the part that repeats. */
export type EngineLoop = { url: string; rpm: number; seconds: number };

export type CarSound = {
  powertrain: PowertrainKind;
  low: EngineLoop;
  high: EngineLoop;
  brightness: number; // 1 = clear, less = deeper and more muffled
};

const FOUR_CYLINDERS = {
  low: { url: '/sounds/car/four-low.mp3', rpm: 1650, seconds: 3.92816 },
  high: { url: '/sounds/car/four-high.mp3', rpm: 3748, seconds: 4.03429 },
};
const SIX_CYLINDERS = {
  low: { url: '/sounds/car/six-low.mp3', rpm: 1500, seconds: 4 },
  high: { url: '/sounds/car/six-high.mp3', rpm: 2602, seconds: 4.05878 },
};

export const CAR_SOUNDS: Record<StreetCarModel, CarSound> = {
  hatchback: { powertrain: 'hybrid', ...FOUR_CYLINDERS, brightness: 1 },
  sedan: { powertrain: 'petrol', ...SIX_CYLINDERS, brightness: 1 },
  crossover: { powertrain: 'hybrid', ...SIX_CYLINDERS, brightness: 0.7 },
};
