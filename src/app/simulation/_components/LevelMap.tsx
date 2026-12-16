'use client';
import { useState } from 'react';
import { PANEL } from '@/lib/ui';
import type { MapChapter } from '../_lib/mapData';
import { LevelTile } from './LevelTile';

type LevelMapProps = { chapters: MapChapter[]; initialChapter: number };

/** Chapter list on the left (practice first, then the tests' own chapters), that chapter's levels on the right. */
export function LevelMap({ chapters, initialChapter }: LevelMapProps) {
  const [selected, setSelected] = useState(initialChapter);
  const chapter = chapters[selected] ?? chapters[0];
  const listed = [...chapters].sort((a, b) => Number(b.isPractice) - Number(a.isPractice));

  return (
    <div className="grid gap-10 md:grid-cols-[20rem_1fr]">
      <ol className={`${PANEL} max-h-[70dvh] space-y-1 overflow-y-auto p-3`}>
        {listed.map(({ index, title, badge, done, tiles }) => {
          const isActive = index === chapter.index;
          return (
            <li key={index}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                className={`flex w-full items-baseline gap-3 rounded-xl border px-3 py-2 text-left transition ${
                  isActive
                    ? 'border-brand text-brand'
                    : 'border-transparent text-white/55 hover:border-white/20 hover:text-white'
                }`}
              >
                <span className="w-6 text-xs tabular-nums text-white/40">{badge}</span>
                <span className="flex-1">{title}</span>
                <span className="text-xs tabular-nums text-white/40">
                  {tiles.length ? `${done}/${tiles.length}` : 'Удахгүй'}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <section className={`${PANEL} space-y-6 p-8`}>
        <h2 className="font-display text-4xl font-black">{chapter.title}</h2>
        {chapter.tiles.length === 0 ? (
          <p className="text-white/50">
            Удахгүй — энэ бүлгийн жолоодлогын даалгавар бэлтгэгдэж байна.
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
            {chapter.tiles.map((tile) => (
              <LevelTile key={tile.id} tile={tile} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
