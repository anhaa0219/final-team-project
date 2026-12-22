import Link from 'next/link';
import { PANEL, PANEL_HOVER } from '@/lib/ui';

type TopicRowProps = {
  number: number;
  title: string;
  count: number;
  href: string;
  isLocked: boolean;
  isFree: boolean; // төлөөгүй хүнд нээлттэй сэдэв: «Үнэгүй» гэж тэмдэглэнэ
  solved: number | null; // зөв хариулсан асуултын тоо; нэвтрээгүй бол null (ахиц харуулахгүй)
};

// Сэдвийн нэг карт: дугаар, нэр, ахиц («12 / 40», бүгд бол ✓). Асуултгүй сэдэв бүдэг, төлбөртэй бол цоожтой
export function TopicRow({ number, title, count, href, isLocked, isFree, solved }: TopicRowProps) {
  const base = 'flex h-full min-h-20 items-center gap-4 px-5 py-4';
  if (count === 0) {
    return (
      <li className={`${base} rounded-3xl border border-white/10 bg-white/[0.02] text-white/30`}>
        <span className="font-display text-2xl font-black">{number}</span>
        <span className="flex-1 leading-snug">{title}</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px]">удахгүй</span>
      </li>
    );
  }
  const showProgress = !isLocked && solved !== null;
  const isDone = showProgress && solved >= count;
  const badge = isDone ? 'bg-green-500/15 text-green-400' : 'bg-brand/15 text-brand';
  return (
    <li>
      <Link
        href={isLocked ? '/pay' : href}
        className={`${base} ${PANEL} ${PANEL_HOVER} group`}
        aria-label={isLocked ? `${title} — төлбөртэй` : undefined}
      >
        <span className="font-display text-2xl font-black text-brand">{number}</span>
        <span className="flex-1 leading-snug text-white/90 group-hover:text-white">{title}</span>
        <span
          className={`flex flex-none items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${badge}`}
        >
          {isLocked && (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden>
              <path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z" />
            </svg>
          )}
          {isFree && 'Үнэгүй · '}
          {isDone && '✓ '}
          {showProgress ? `${solved} / ${count}` : `${count} тест`}
        </span>
      </Link>
    </li>
  );
}
