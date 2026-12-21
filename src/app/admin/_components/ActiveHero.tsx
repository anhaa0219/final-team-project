import { SERIES } from '../_lib/stats/colors';

type ActiveHeroProps = { total: number; activeToday: number; active7: number; active30: number };

const share = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100));

/** The headline: how many of all users are really using the site, then today / 7 / 30 days. */
export function ActiveHero({ total, activeToday, active7, active30 }: ActiveHeroProps) {
  const meters = [
    { key: 'today', label: 'Өнөөдөр', value: activeToday },
    { key: 'week', label: '7 хоногт', value: active7 },
    { key: 'month', label: '30 хоногт', value: active30 },
  ];
  return (
    <section
      aria-label="Идэвхтэй хэрэглэгч"
      className={`grid gap-6 rounded-2xl border border-brand/30 bg-[#17181b] bg-[radial-gradient(ellipse_at_top_left,rgba(255,196,0,0.1),transparent_65%)] p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center`}
    >
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-brand">Идэвхтэй хэрэглэгч</p>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="text-6xl font-semibold leading-none text-white">{active7}</span>
          <span className="text-xl text-white/40">/ {total}</span>
        </p>
        <p className="mt-2 text-sm text-white/55">
          Сүүлийн 7 хоногт нийт хэрэглэгчийн{' '}
          <span className="font-semibold text-white">{share(active7, total)}%</span> нь сайтыг
          ашигласан. Админ ороогүй.
        </p>
      </div>
      <ul className="space-y-3">
        {meters.map((meter) => (
          <li
            key={meter.key}
            title={`${meter.label} идэвхтэй: ${meter.value} (${share(meter.value, total)}%)`}
          >
            <div className="mb-1.5 flex items-baseline justify-between text-sm">
              <span className="text-white/60">{meter.label} идэвхтэй</span>
              <span className="tabular-nums">
                <span className="font-semibold text-white">{meter.value}</span>
                <span className="ml-2 text-xs text-white/40">{share(meter.value, total)}%</span>
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${share(meter.value, total)}%`,
                  minWidth: meter.value > 0 ? 4 : 0,
                  background: SERIES,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
