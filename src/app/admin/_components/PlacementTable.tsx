import { CARD } from '../_lib/card';
import { formatDateTime } from '../_lib/format';
import { LEVELS, type PlacementPerson } from '../_lib/stats/placementStats';

const HEADINGS = ['Нэр', 'Утас', 'Нас', 'Байршил', 'Оноо', 'Түвшин', 'Огноо', 'Төлсөн'];
const CELL = 'px-4 py-3 tabular-nums text-white/70 whitespace-nowrap';

/** Everyone who started the placement test, newest first, with a tap-to-call phone number, age and place. */
export function PlacementTable({ people }: { people: PlacementPerson[] }) {
  if (people.length === 0) {
    return <p className={`${CARD} px-5 py-6 text-sm text-white/60`}>Энд хэн ч алга.</p>;
  }
  return (
    <div className={`${CARD} overflow-x-auto`}>
      <table className="w-full min-w-[960px] text-left text-sm">
        <thead className="text-[11px] uppercase tracking-[0.15em] text-white/45">
          <tr>
            {HEADINGS.map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {people.map((person) => {
            const level = LEVELS[person.level];
            return (
              <tr key={person.userId} className="transition hover:bg-white/[0.03]">
                <td className="px-4 py-3">
                  <p className="font-semibold">{person.name}</p>
                  <p className="text-xs text-white/50">
                    {person.email ?? person.accountName ?? person.userId}
                  </p>
                </td>
                <td className={CELL}>
                  <a href={`tel:${person.phone}`} className="text-brand hover:underline">
                    {person.phone}
                  </a>
                </td>
                <td className={CELL}>{person.age ?? '—'}</td>
                <td className={CELL}>
                  {person.district && person.province
                    ? `${person.district}, ${person.province}`
                    : '—'}
                </td>
                <td className={`${CELL} font-semibold text-white`}>
                  {person.correct === null ? '—' : `${person.correct}/20`}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-2 whitespace-nowrap text-white/80">
                    <span
                      className="size-2.5 shrink-0 rounded-[3px]"
                      style={{ background: level.color }}
                    />
                    {level.label}
                  </span>
                </td>
                <td className={CELL}>{formatDateTime(person.finishedAt ?? person.startedAt)}</td>
                <td className={CELL}>
                  {person.paidAfter ? <span className="text-brand">✓ Төлсөн</span> : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
