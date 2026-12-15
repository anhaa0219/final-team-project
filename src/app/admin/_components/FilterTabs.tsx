import Link from 'next/link';

export type FilterTab = { key: string; label: string; href: string };

/** Pill links that keep a filter in the URL, so it survives a refresh. */
export function FilterTabs({
  tabs,
  active,
  label,
}: {
  tabs: FilterTab[];
  active: string;
  label: string;
}) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label={label}>
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.key === active ? 'page' : undefined}
          className={`rounded-full px-4 py-1.5 text-sm transition ${
            tab.key === active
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
