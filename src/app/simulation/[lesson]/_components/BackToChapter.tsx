import Link from 'next/link';
import { EDGE_LEFT, EDGE_TOP } from '../_lib/safeArea';

/** Top-left way out of a lesson, back to the level list of its chapter. Always on screen. */
export function BackToChapter({ chapter }: { chapter: number }) {
  return (
    <Link
      href={`/simulation?chapter=${chapter}`}
      aria-label="Буцах"
      className="absolute z-30 inline-flex h-10 items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 text-sm font-semibold text-white shadow-xl backdrop-blur transition hover:border-brand/70 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      style={{ left: EDGE_LEFT, top: EDGE_TOP }}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden
      >
        <path d="M15 5 8 12l7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>Буцах</span>
    </Link>
  );
}
