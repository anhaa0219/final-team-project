import Link from 'next/link';
import type { ChapterTile } from '../_lib/mapData';

const BASE =
  'flex aspect-square items-center justify-center rounded-2xl border text-lg font-semibold transition';

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
      <path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z" />
    </svg>
  );
}

/**
 * One level: green when passed, glowing when it's the one to play, a grey lock until the level
 * before it is passed, and a yellow lock (to /pay) when it needs a paid month.
 */
export function LevelTile({ tile }: { tile: ChapterTile }) {
  if (tile.state === 'locked-pay') {
    return (
      <Link
        href="/pay"
        className={`${BASE} border-brand/40 bg-brand/[0.06] text-brand/80 hover:border-brand hover:text-brand`}
        aria-label={`Түвшин ${tile.position} — төлбөртэй`}
      >
        <LockIcon />
      </Link>
    );
  }
  if (tile.state === 'locked-progress') {
    return (
      <div
        className={`${BASE} border-white/10 bg-white/[0.02] text-white/25`}
        aria-label={`Түвшин ${tile.position} түгжээтэй`}
      >
        <LockIcon />
      </div>
    );
  }
  const look =
    tile.state === 'passed'
      ? 'border-brand/60 bg-brand/10 text-brand hover:border-brand'
      : 'border-transparent bg-gradient-to-br from-brand to-brand-hot font-display font-black text-black shadow-[0_0_22px_rgba(255,196,0,0.45)] hover:scale-110';
  return (
    <Link href={`/simulation/${tile.id}`} className={`${BASE} ${look}`}>
      {tile.position}
    </Link>
  );
}
