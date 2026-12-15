'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useEffectEvent, useState } from 'react';
import { EDGE_LEFT, EDGE_TOP } from '../_lib/safeArea';
import { ExitPrompt } from './ExitPrompt';

type BackToChapterProps = {
  chapter: number;
  isDriving: boolean; // a lesson in progress asks "Гарах уу?" before leaving
  isCompact?: boolean; // phone controls: arrow only, the speed readout sits beside it
  onPauseChange?: (isPaused: boolean) => void; // the drive stops while the prompt is open
};

const LOOK =
  'pointer-events-auto absolute z-30 inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 text-sm font-semibold text-white shadow-xl backdrop-blur transition hover:border-brand/70 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60';
const CORNER = { left: EDGE_LEFT, top: EDGE_TOP, touchAction: 'manipulation' } as const;

/**
 * Top-left way out of a lesson, back to the level list of its chapter. Always on screen. Before
 * and after the drive it just leaves; while driving it (or Esc on a keyboard) asks first.
 * Short landscape screens show only the arrow, so the cards fit beside it.
 */
export function BackToChapter({
  chapter,
  isDriving,
  isCompact = false,
  onPauseChange,
}: BackToChapterProps) {
  const router = useRouter();
  const [isAsking, setIsAsking] = useState(false);
  const href = `/simulation?chapter=${chapter}`;
  const isPrompting = isAsking && isDriving;
  const notifyPause = useEffectEvent((isPaused: boolean) => onPauseChange?.(isPaused));
  useEffect(() => notifyPause(isPrompting), [isPrompting]);

  useEffect(() => {
    if (!isDriving) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return;
      setIsAsking((asking) => !asking);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDriving]);

  const content = (
    <>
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
      {!isCompact && <span className="[@media(max-height:480px)]:hidden">Буцах</span>}
    </>
  );
  if (!isDriving) {
    return (
      <Link href={href} aria-label="Буцах" className={LOOK} style={CORNER}>
        {content}
      </Link>
    );
  }
  return (
    <>
      <button
        type="button"
        aria-label="Буцах"
        onClick={() => setIsAsking(true)}
        className={LOOK}
        style={CORNER}
      >
        {content}
      </button>
      {isPrompting && (
        <ExitPrompt onLeave={() => router.push(href)} onStay={() => setIsAsking(false)} />
      )}
    </>
  );
}
