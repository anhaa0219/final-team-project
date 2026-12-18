import Link from 'next/link';
import type { AdminView } from '../_lib/filters';
import { formatDateTime } from '../_lib/format';
import { NavIcon } from './NavIcon';

export type NavItem = { view: AdminView; label: string; href: string; count?: number };

type AdminNavProps = { items: NavItem[]; active: AdminView; updatedAt: Date };

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-lg bg-brand text-sm font-black text-black">
        Ж
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold text-white">Жолооч</span>
        <span className="block text-[11px] text-white/45">Админ самбар</span>
      </span>
    </Link>
  );
}

/** Sections: a sidebar on wide screens, a sticky scrolling tab row on phones. Kept in `?view=`. */
export function AdminNav({ items, active, updatedAt }: AdminNavProps) {
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-white/[0.07] bg-[#0f1012] px-3 py-6 lg:flex">
        <div className="px-2">
          <Brand />
        </div>
        <nav aria-label="Админ хэсгүүд" className="mt-8 flex flex-col gap-0.5">
          {items.map((item) => {
            const isActive = item.view === active;
            return (
              <Link
                key={item.view}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-white/[0.07] font-medium text-white'
                    : 'text-white/55 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {isActive && (
                  <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand" />
                )}
                <span className={isActive ? 'text-brand' : ''}>
                  <NavIcon view={item.view} />
                </span>
                {item.label}
                {item.count !== undefined && (
                  <span className="ml-auto text-xs tabular-nums text-white/40">{item.count}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-3 px-3 text-xs text-white/40">
          <p>Шинэчилсэн {formatDateTime(updatedAt)}</p>
          <Link href="/menu" className="block transition hover:text-brand">
            ← Цэс рүү
          </Link>
        </div>
      </aside>
      <div className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0b0b0d]/95 lg:hidden">
        <div className="flex items-center justify-between px-4 pt-4">
          <Brand />
          <Link href="/menu" className="text-xs text-white/50 hover:text-brand">
            ← Цэс
          </Link>
        </div>
        <nav
          aria-label="Админ хэсгүүд"
          className="mt-3 flex gap-1 overflow-x-auto px-2 [scrollbar-width:none]"
        >
          {items.map((item) => {
            const isActive = item.view === active;
            return (
              <Link
                key={item.view}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-3 pb-3 pt-1 text-sm transition ${
                  isActive
                    ? 'border-brand font-medium text-white'
                    : 'border-transparent text-white/55'
                }`}
              >
                <NavIcon view={item.view} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
