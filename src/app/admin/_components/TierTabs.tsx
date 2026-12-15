import Link from 'next/link';
import type { AdminStats, TierFilter } from '../_lib/summary';

/** All / Paid / Free filter, kept in the URL as ?tier= so it survives a refresh. */
export function TierTabs({ active, stats }: { active: TierFilter; stats: AdminStats }) {
  const tabs: { filter: TierFilter; label: string; href: string }[] = [
    { filter: 'all', label: `Бүгд (${stats.signedUp})`, href: '/admin' },
    { filter: 'paid', label: `Төлсөн (${stats.paid})`, href: '/admin?tier=paid' },
    { filter: 'free', label: `Үнэгүй (${stats.free})`, href: '/admin?tier=free' },
  ];
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Төлөвөөр шүүх">
      {tabs.map((tab) => (
        <Link
          key={tab.filter}
          href={tab.href}
          aria-current={tab.filter === active ? 'page' : undefined}
          className={`rounded-full px-4 py-1.5 text-sm transition ${
            tab.filter === active
              ? 'bg-brand font-semibold text-black'
              : 'border border-white/15 text-white/70 hover:border-brand/60 hover:text-white'
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
