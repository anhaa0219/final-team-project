'use client';
import { useEffect, useState } from 'react';
import {
  atmosphere,
  jumpToScenario,
  nowSeconds,
  visibleMinutes,
  visibleScenario,
} from './atmosphere/atmosphere';
import { SCENARIOS, SEASON_LABEL } from './atmosphere/scenarios';
import { AVENUE_NAME, routeState } from './city/routeState';
import { WeatherGlyph } from './WeatherGlyph';

type Reading = { minutes: number; index: number; blending: boolean; place: string };

const read = (): Reading => ({
  minutes: visibleMinutes(),
  index: SCENARIOS.indexOf(visibleScenario()),
  blending: atmosphere.blend > 0,
  place: routeState.place,
});

function formatClock(minutes: number) {
  const whole = Math.floor(minutes) % (24 * 60);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}

/**
 * Live card for the backdrop's city: clock, season, weather, temperature and where on Peace
 * Avenue the drive is.
 * The dots jump straight to a scenario. Reads the shared atmosphere a few times a second.
 */
export function SceneClock({ className = '' }: { className?: string }) {
  const [reading, setReading] = useState<Reading>({
    minutes: SCENARIOS[0].clock[0],
    index: 0,
    blending: false,
    place: '',
  });

  useEffect(() => {
    const timer = window.setInterval(() => setReading(read()), 250);
    return () => window.clearInterval(timer);
  }, []);

  const scenario = SCENARIOS[reading.index] ?? SCENARIOS[0];
  const [hours, mins] = formatClock(reading.minutes).split(':');

  return (
    <section
      aria-label="Хотын цаг агаар"
      className={`pointer-events-auto w-fit rounded-2xl border border-white/10 bg-ink/70 px-4 py-3 text-white shadow-xl sm:rounded-3xl sm:px-5 sm:py-4 ${className}`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        <p className="font-display text-3xl font-black tabular-nums leading-none sm:text-4xl">
          {hours}
          <span className="animate-pulse text-brand">:</span>
          {mins}
        </p>
        <div className="h-9 w-px bg-white/15" />
        <div className="space-y-1 text-xs sm:text-sm">
          <p className="flex items-center gap-1.5 font-semibold">
            <WeatherGlyph icon={scenario.icon} className="h-4 w-4 text-brand sm:h-5 sm:w-5" />
            {scenario.weather}
            <span className="text-white/60">
              · {scenario.tempC > 0 ? '+' : ''}
              {scenario.tempC}°C
            </span>
          </p>
          <p className="text-white/60">
            <span className="rounded-full bg-brand/15 px-2 py-0.5 text-brand">
              {SEASON_LABEL[scenario.season]}
            </span>{' '}
            <span className="hidden sm:inline">{AVENUE_NAME}</span>
          </p>
          <p className="hidden max-w-60 truncate text-[11px] text-white/45 sm:block">
            {reading.place ? `📍 ${reading.place}` : 'Улаанбаатар хот'}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5" role="group" aria-label="Улирал солих">
        {SCENARIOS.map((item, i) => (
          <button
            key={item.key}
            type="button"
            title={`${SEASON_LABEL[item.season]} · ${item.weather}`}
            aria-label={`${SEASON_LABEL[item.season]} · ${item.weather}`}
            aria-pressed={i === reading.index}
            onClick={() => {
              jumpToScenario(i, nowSeconds());
              setReading(read());
            }}
            className={`h-1.5 rounded-full transition-all ${
              i === reading.index ? 'w-7 bg-brand' : 'w-3 bg-white/25 hover:bg-white/50'
            }`}
          />
        ))}
        <span className="ml-auto pl-3 text-[10px] uppercase tracking-[0.2em] text-white/35">
          {reading.blending ? 'солигдож байна' : 'шууд'}
        </span>
      </div>
      <p className="mt-2 text-[9px] text-white/30">Газрын зураг © OpenStreetMap</p>
    </section>
  );
}
