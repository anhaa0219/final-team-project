'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ExitPrompt } from './ExitPrompt';

type DriveExitButtonProps = {
  href: string; // the lesson list this lesson belongs to
  isDriving: boolean; // a lesson in progress asks before leaving
  isCompact?: boolean; // phone controls: arrow only, the speed readout sits beside it
  // (short landscape screens are always arrow only, so the cards fit beside it)
};

const CORNER = {
  top: 'max(0.75rem, env(safe-area-inset-top))',
  left: 'max(0.75rem, env(safe-area-inset-left))',
};
const LOOK =
  'pointer-events-auto absolute z-30 inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl bg-black/35 px-3 text-sm font-bold text-white ring-1 ring-white/15 drop-shadow backdrop-blur-sm transition hover:bg-black/55';

/**
 * "← Буцах" in the drive screen's top-left corner. Before and after the drive it just leaves;
 * while driving it (or Esc on a keyboard) asks "Гарах уу?" first.
 */
export function DriveExitButton({ href, isDriving, isCompact = false }: DriveExitButtonProps) {
  const router = useRouter();
  const [isAsking, setIsAsking] = useState(false);
  const isPrompting = isAsking && isDriving;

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
      <span aria-hidden>←</span>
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
        style={{ ...CORNER, touchAction: 'manipulation' }}
      >
        {content}
      </button>
      {isPrompting && (
        <ExitPrompt onLeave={() => router.push(href)} onStay={() => setIsAsking(false)} />
      )}
    </>
  );
}
