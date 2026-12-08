import Link from 'next/link';

/** Steering-wheel badge + wordmark. */
export function GameLogo() {
  return (
    <Link href="/menu" className="flex items-center gap-2.5" aria-label="800 тест — нүүр">
      <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden>
        <defs>
          <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b6f22e" />
            <stop offset="1" stopColor="#ffc62b" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="17" fill="none" stroke="url(#logo-gradient)" strokeWidth="4" />
        <circle cx="20" cy="20" r="4.5" fill="url(#logo-gradient)" />
        <path d="M4 20h11M25 20h11M20 24.5V37" stroke="url(#logo-gradient)" strokeWidth="4" />
      </svg>
      <span className="font-display text-xl font-black leading-none">
        800
        <span className="block text-[10px] font-extrabold tracking-[0.3em] text-volt">ТЕСТ</span>
      </span>
    </Link>
  );
}
