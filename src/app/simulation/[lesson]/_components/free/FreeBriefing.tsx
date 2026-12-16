import { ArrowCircle } from '@/components/game/ArrowCircle';
import { BackLink } from '@/components/game/BackLink';
import { GRADIENT_TEXT, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import { STARS } from '../../_lib/free/city';
import { ControlsHint } from '../ControlsHint';

type FreeBriefingProps = {
  isNight: boolean;
  onNightChange: (isNight: boolean) => void;
  onStart: () => void;
};

const TIMES = [
  { label: 'Өдөр', isNight: false },
  { label: 'Шөнө', isNight: true },
];

/** Before the free drive: what it is in two lines, day or night, the keys, start. */
export function FreeBriefing({ isNight, onNightChange, onStart }: FreeBriefingProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center-safe overflow-y-auto overscroll-contain bg-black/30 px-4 py-6 text-white sm:px-16"
      style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className={`${PANEL} my-auto w-full max-w-2xl space-y-4 p-5 sm:space-y-5 sm:p-10`}>
        <BackLink href="/menu" />
        <h1 className={`font-display text-3xl font-black sm:text-5xl ${GRADIENT_TEXT}`}>
          Хотоор чөлөөтэй тойр
        </h1>
        <p className="text-base text-white/80 sm:text-lg">
          Дуртай тийшээ эргээрэй. Хугацаа шахахгүй, алдаа гаргасан ч унахгүй. Замд нуугдсан{' '}
          {STARS.length} одыг олж чадах уу?
        </p>
        <div role="group" aria-label="Цаг" className="flex gap-2">
          {TIMES.map((time) => (
            <button
              key={time.label}
              type="button"
              aria-pressed={time.isNight === isNight}
              onClick={() => onNightChange(time.isNight)}
              className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition ${
                time.isNight === isNight
                  ? 'border-brand bg-brand text-ink'
                  : 'border-white/20 hover:border-brand/70'
              }`}
            >
              {time.label}
            </button>
          ))}
        </div>
        <ControlsHint />
        <button
          type="button"
          autoFocus
          onClick={onStart}
          className="group inline-flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          <span className={`${PRIMARY_BUTTON} text-base sm:text-lg`}>Жолоодъё</span>
          <ArrowCircle />
        </button>
      </div>
    </div>
  );
}
