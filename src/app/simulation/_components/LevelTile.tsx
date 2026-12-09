import Link from 'next/link';

type LevelTileProps = {
  lessonNumber: number;
  position: number;
  state: 'passed' | 'open' | 'locked';
};

/** One lesson: green when passed, glowing when it's the one to play, dimmed with a lock when locked. */
export function LevelTile({ lessonNumber, position, state }: LevelTileProps) {
  const base =
    'flex aspect-square items-center justify-center rounded-2xl border text-lg font-semibold transition';
  if (state === 'locked') {
    return (
      <div
        className={`${base} border-white/10 bg-white/[0.02] text-white/25`}
        aria-label={`Хичээл ${position} түгжээтэй`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
          <path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z" />
        </svg>
      </div>
    );
  }
  const look =
    state === 'passed'
      ? 'border-brand/60 bg-brand/10 text-brand hover:border-brand'
      : 'border-transparent bg-gradient-to-br from-brand to-brand-hot font-display font-black text-black shadow-[0_0_22px_rgba(255,196,0,0.45)] hover:scale-110';
  return (
    <Link href={`/simulation/${lessonNumber}`} className={`${base} ${look}`}>
      {position}
    </Link>
  );
}
