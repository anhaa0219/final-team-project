import Link from 'next/link';
import type { ReactNode } from 'react';
import { GameLogo } from './GameLogo';
import { MobileMenu } from './MobileMenu';
import { NAV_LINKS, type NavKey } from './navLinks';
type GameNavProps = { active?: NavKey; right?: ReactNode };

/** Top bar inside the frame: logo, pill links (active one outlined), actions on the right. */
export function GameNav({ active, right }: GameNavProps) {
  return (
    <header className="relative z-20 flex items-center justify-between gap-3 px-4 py-3 tiny:py-2! sm:px-6 sm:py-5 md:px-10">
      <GameLogo />
      <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-ink/60 p-1 md:flex">
        {NAV_LINKS.map((link) => {
          if (!link.href) {
            return (
              <span key={link.key} className="rounded-full px-5 py-2 text-sm text-white/35">
                {link.label}
                <span className="ml-1.5 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px]">
                  удахгүй
                </span>
              </span>
            );
          }
          const look =
            link.key === active
              ? 'bg-brand text-ink font-semibold'
              : 'text-white/80 hover:bg-white/10 hover:text-white';
          return (
            <Link
              key={link.key}
              href={link.href}
              className={`rounded-full px-5 py-2 text-sm transition ${look}`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex items-center gap-2 sm:gap-3">
        {right}
        <MobileMenu active={active} />
      </div>
    </header>
  );
}
