import Link from 'next/link';
import { NAV_LINKS, type NavKey } from './navLinks';

/** Phone-only menu: a burger button that opens the nav links as a dropdown (no JS needed). */
export function MobileMenu({ active }: { active?: NavKey }) {
  return (
    <details className="group relative md:hidden">
      <summary
        className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/15 bg-ink/70 [&::-webkit-details-marker]:hidden"
        aria-label="Цэс"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
          <path
            d="M4 7h16M4 12h16M4 17h10"
            strokeWidth="2"
            strokeLinecap="round"
            className="group-open:hidden"
          />
          <path
            d="M6 6l12 12M18 6 6 18"
            strokeWidth="2"
            strokeLinecap="round"
            className="hidden group-open:block"
          />
        </svg>
      </summary>
      <nav className="absolute right-0 top-12 flex w-48 flex-col gap-1 rounded-2xl border border-brand/30 bg-ink/95 p-2 shadow-2xl">
        {NAV_LINKS.map((link) =>
          link.href ? (
            <Link
              key={link.key}
              href={link.href}
              className={`rounded-xl px-4 py-2.5 text-sm ${
                link.key === active ? 'bg-brand font-semibold text-ink' : 'hover:bg-white/10'
              }`}
            >
              {link.label}
            </Link>
          ) : (
            <span key={link.key} className="px-4 py-2.5 text-sm text-white/35">
              {link.label} · удахгүй
            </span>
          ),
        )}
      </nav>
    </details>
  );
}
