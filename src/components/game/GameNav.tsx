import Link from 'next/link';
import type { ReactNode } from 'react';
import { GameLogo } from './GameLogo';

const LINKS = [
  { href: '/menu', label: 'Нүүр', key: 'menu' },
  { href: '/simulation', label: 'Симуляци', key: 'simulation' },
  { href: null, label: '800 тест', key: 'tests' },
] as const;

type GameNavProps = { active?: (typeof LINKS)[number]['key']; right?: ReactNode };

/** Top bar inside the frame: logo, pill links (active one outlined), actions on the right. */
export function GameNav({ active, right }: GameNavProps) {
  return (
    <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
      <GameLogo />
      <nav className="hidden items-center gap-2 md:flex">
        {LINKS.map((link) => {
          const look =
            link.key === active
              ? 'border-volt text-volt'
              : 'border-transparent text-white/80 hover:text-white';
          if (!link.href) {
            return (
              <span
                key={link.key}
                className="rounded-full border border-transparent px-5 py-2 text-sm text-white/35"
              >
                {link.label}
              </span>
            );
          }
          return (
            <Link
              key={link.key}
              href={link.href}
              className={`rounded-full border px-5 py-2 text-sm transition ${look}`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="flex items-center gap-3">{right}</div>
    </header>
  );
}
