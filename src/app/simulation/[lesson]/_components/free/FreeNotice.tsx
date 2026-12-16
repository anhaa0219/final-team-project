'use client';
import { useEffect, useState } from 'react';
import { STARS } from '../../_lib/free/city';
import { MISTAKES, type Notice } from '../../_lib/free/freeStore';

const SHOW_MS = 3800;

function textOf(kind: Notice['kind'], collected: number): { title: string; advice: string } {
  if (kind === 'allStars') {
    return {
      title: 'Бүх одыг цуглууллаа!',
      advice: 'Гайхалтай! Үргэлжлүүлж тойрох уу, дуусгах уу?',
    };
  }
  if (kind === 'star') {
    return {
      title: `Од авлаа: ${collected} / ${STARS.length}`,
      advice: 'Дараагийнхыг зургаас хараарай.',
    };
  }
  return MISTAKES[kind];
}

/** One short card: a star picked up or a mistake and what to do instead. Give it `key={notice.id}`. */
export function FreeNotice({ notice, collected }: { notice: Notice; collected: number }) {
  const [isShown, setIsShown] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setIsShown(false), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, []);
  const isGood = notice.kind === 'star' || notice.kind === 'allStars';
  const { title, advice } = textOf(notice.kind, collected);
  return (
    <div
      role="status"
      className={`max-w-md rounded-2xl border bg-ink/90 px-4 py-2.5 text-center text-white transition duration-300 starting:-translate-y-2 starting:opacity-0 ${
        isGood ? 'border-brand/70' : 'border-rose-400/70'
      } ${isShown ? '' : 'opacity-0'}`}
    >
      <p className={`font-display text-lg font-black ${isGood ? 'text-brand' : 'text-rose-300'}`}>
        {title}
      </p>
      <p className="text-sm text-white/80">{advice}</p>
    </div>
  );
}
