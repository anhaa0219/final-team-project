'use client';
import { STREET_CARS, STREET_CAR_MODELS } from '@/components/scene/streetCars';
import { saveMyCar, useMyCar, useMyPaint } from '@/lib/myCar';
import { PANEL } from '@/lib/ui';
import { CarPreview } from './CarPreview';
import { PaintPicker } from './PaintPicker';

/** "My car": pick the car to drive in every lesson and its paint; the choice stays in this browser. */
export function CarPicker() {
  const chosen = useMyCar();
  const paint = useMyPaint();

  return (
    <section className={`${PANEL} grid gap-6 p-6 md:grid-cols-[1fr_18rem] md:items-center`}>
      <div className="space-y-4">
        <h2 className="font-display text-3xl font-black">Миний машин</h2>
        <p className="text-white/55">Бүх хичээлд энэ машинаа жолоодно.</p>
        <div className="flex flex-wrap gap-3">
          {STREET_CAR_MODELS.map((model) => {
            const isChosen = model === chosen;
            return (
              <button
                key={model}
                type="button"
                aria-pressed={isChosen}
                onClick={() => saveMyCar(model)}
                className={`rounded-full border px-5 py-2 font-semibold transition ${
                  isChosen
                    ? 'border-brand bg-brand text-black'
                    : 'border-white/20 text-white/70 hover:border-white/50 hover:text-white'
                }`}
              >
                {isChosen ? '✓ ' : ''}
                {STREET_CARS[model].label}
              </button>
            );
          })}
        </div>
        <PaintPicker />
      </div>
      <div className="h-44 overflow-hidden rounded-2xl bg-white/10 md:h-48">
        <CarPreview model={chosen} paint={paint} />
      </div>
    </section>
  );
}
