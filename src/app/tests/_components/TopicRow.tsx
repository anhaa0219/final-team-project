import Link from 'next/link';
import { PANEL, PANEL_HOVER } from '@/lib/ui';

type TopicRowProps = {
  number: number;
  title: string;
  count: number;
  href: string;
};

// Сэдвийн нэг карт: дугаар, нэр, 3D асуултын тоо. Асуултгүй сэдэв бүдэг харагдана
export function TopicRow({ number, title, count, href }: TopicRowProps) {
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
  return (
    <li>
      <Link href={href} className={`${base} ${PANEL} ${PANEL_HOVER} group`}>
        <span className="font-display text-2xl font-black text-brand">{number}</span>
        <span className="flex-1 leading-snug text-white/90 group-hover:text-white">{title}</span>
        <span className="rounded-full bg-brand/15 px-2.5 py-1 text-xs font-semibold text-brand">
          {count} тест
        </span>
      </Link>
    </li>
  );
}
