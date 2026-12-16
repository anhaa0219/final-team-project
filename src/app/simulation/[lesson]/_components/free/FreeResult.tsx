'use client';
import Link from 'next/link';
import { OUTLINE_BUTTON, PANEL, PRIMARY_BUTTON } from '@/lib/ui';
import { STARS } from '../../_lib/free/city';
import { MISTAKES, type FreeSnapshot, type MistakeKind } from '../../_lib/free/freeStore';

type FreeResultProps = {
  free: FreeSnapshot;
  onContinue: () => void;
  onRestart: () => void;
};

function headline(stars: number, mistakes: number): string {
  if (mistakes === 0) return 'Цэвэр жолоодлоо!';
  return stars === STARS.length ? 'Бүх одыг олсон!' : 'Сайхан тойрлоо!';
}

/** After the free drive: stars, distance, and each mistake with the chapter that teaches it. */
export function FreeResult({ free, onContinue, onRestart }: FreeResultProps) {
  const made = (Object.keys(MISTAKES) as MistakeKind[])
    .map((kind) => ({ kind, count: free.mistakes[kind] ?? 0 }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);
  const total = made.reduce((sum, { count }) => sum + count, 0);
  const figures = [
    { label: 'од', value: `${free.stars.length}/${STARS.length}` },
    { label: 'км', value: free.distanceKm.toFixed(1) },
    { label: 'алдаа', value: String(total) },
  ];
  const lessonsHref = made[0]
    ? `/simulation?chapter=${MISTAKES[made[0].kind].chapter}`
    : '/simulation';
  return (
    <div
      className="absolute inset-0 z-40 flex items-center-safe justify-center overflow-y-auto overscroll-contain bg-black/60 px-4 py-6 text-white"
      style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className={`${PANEL} my-auto flex w-full max-w-xl flex-col gap-5 p-5 sm:p-10`}>
        <h2 className="text-center font-display text-3xl font-black text-brand sm:text-5xl">
          {headline(free.stars.length, total)}
        </h2>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {figures.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse rounded-2xl bg-white/5 py-3">
              <dt className="text-sm text-white/60">{label}</dt>
              <dd className="font-display text-2xl font-black tabular-nums sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
        {made.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm text-white/70">
              Бодит шалгалтад унагах алдаанууд. Дарж сураарай:
            </p>
            <ul className="space-y-2">
              {made.map(({ kind, count }) => (
                <li key={kind}>
                  <Link
                    href={`/simulation?chapter=${MISTAKES[kind].chapter}`}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-2 text-sm transition hover:border-brand/70"
                  >
                    <span>
                      {MISTAKES[kind].title}
                      <span className="text-white/50"> × {count}</span>
                    </span>
                    <span className="shrink-0 text-brand">{MISTAKES[kind].chapter}-р бүлэг →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-center text-white/80">
            Нэг ч алдаа гаргасангүй. Одоо жинхэнэ түвшнүүд дээр өөрийгөө сориорой.
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <Link href={lessonsHref} className={`${PRIMARY_BUTTON} text-center`}>
            Хичээл эхлэх
          </Link>
          <button type="button" autoFocus onClick={onContinue} className={OUTLINE_BUTTON}>
            Үргэлжлүүлэх
          </button>
          <button type="button" onClick={onRestart} className={OUTLINE_BUTTON}>
            Дахин эхлэх
          </button>
        </div>
        <Link href="/menu" className="text-center text-sm text-white/60 hover:text-brand">
          Нүүр хуудас
        </Link>
      </div>
    </div>
  );
}
