import Link from 'next/link';

export type FilterTab = { key: string; label: string; href: string; count?: number };

/** A segmented control of links, so the choice lives in the URL and survives a refresh. */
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
    <nav
      aria-label={label}
      className="inline-flex max-w-full gap-0.5 overflow-x-auto [scrollbar-width:none] rounded-xl border border-white/[0.08] bg-[#17181b] p-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] transition ${
              isActive
                ? 'bg-brand font-semibold text-black'
                : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className={`tabular-nums ${isActive ? 'text-black/60' : 'text-white/35'}`}>
                {tab.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
