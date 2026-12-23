import Image from 'next/image';
import Link from 'next/link';
import type { ChapterTile, TileState } from '../_lib/mapData';
import { LockIcon } from './LockIcon';

const BASE = 'flex flex-col overflow-hidden rounded-2xl border bg-white/[0.04] transition';
const LOOK: Record<TileState, string> = {
  passed: 'border-brand/60 hover:border-brand',
  open: 'border-brand shadow-[0_0_22px_rgba(255,196,0,0.45)] hover:scale-105',
  'locked-progress': 'border-white/10',
  'locked-pay': 'border-brand/30 hover:border-brand',
};
const TITLE_LOOK: Record<TileState, string> = {
  passed: 'text-white',
  open: 'bg-gradient-to-br from-brand to-brand-hot text-black',
  'locked-progress': 'text-white/50',
  'locked-pay': 'text-white/70',
};
const STATE_LABEL: Record<TileState, string> = {
  passed: 'давсан',
  open: 'нээлттэй',
  'locked-progress': 'түгжээтэй',
  'locked-pay': 'төлбөртэй',
};

/**
 * One level: a picture of what happens in it and its name below. Locked ones are dimmed but stay
 * readable; the ones that need a paid month lead to /pay.
 */
export function LevelCard({ tile }: { tile: ChapterTile }) {
  const { id, position, title, state } = tile;
  const isLocked = state === 'locked-progress' || state === 'locked-pay';
  const look = `${BASE} ${LOOK[state]}`;
  const label = `Түвшин ${position}: ${title} — ${STATE_LABEL[state]}`;
  const face = (
    <>
      <span className="relative block aspect-square">
        <Image
          src={`/levels/${id}.webp`}
          alt=""
          fill
          unoptimized
          className={`object-cover ${isLocked ? 'brightness-[0.65] saturate-75' : ''}`}
        />
        {state === 'passed' && (
          <span className="absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand text-sm font-black text-black">
            ✓
          </span>
        )}
        {isLocked && (
          <span
            className={`absolute inset-0 grid place-items-center ${
              state === 'locked-pay' ? 'text-brand' : 'text-white/80'
            }`}
          >
            <LockIcon className="h-7 w-7" />
          </span>
        )}
      </span>
      <span
        className={`grid flex-1 place-items-center px-1 py-2 text-center text-[11px] leading-tight font-semibold [overflow-wrap:anywhere] ${TITLE_LOOK[state]}`}
      >
        {title}
      </span>
    </>
  );
  if (state === 'locked-progress') {
    return (
      <div role="img" className={look} aria-label={label}>
        {face}
      </div>
    );
  }
  return (
    <Link
      href={state === 'locked-pay' ? '/pay' : `/simulation/${id}`}
      className={look}
      aria-label={label}
    >
      {face}
    </Link>
  );
}
