import type { ReactNode } from 'react';
import { GameFrame } from '@/components/game/GameFrame';
import { PANEL } from '@/lib/ui';

type DoneCardProps = { title: string; tone: 'ok' | 'bad' | 'wait'; children: ReactNode };

/** The centred result card on /pay/done: a coloured title and what to do next. */
export function DoneCard({ title, tone, children }: DoneCardProps) {
  const color = tone === 'ok' ? 'text-brand' : tone === 'bad' ? 'text-rose-400' : 'text-white';
  return (
    <GameFrame>
      <div className="flex h-full flex-col overflow-y-auto px-4 py-6">
        <div
          className={`${PANEL} m-auto flex w-full max-w-md flex-col items-center gap-5 px-6 py-10 text-center`}
        >
          <p className={`font-display text-3xl font-black ${color}`}>{title}</p>
          {children}
        </div>
      </div>
    </GameFrame>
  );
}
