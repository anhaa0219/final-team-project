'use client';
import { useRef, useState } from 'react';
import { PANEL } from '@/lib/ui';
import type { MapChapter } from '../_lib/mapData';
import { LevelCard } from './LevelCard';

type LevelMapProps = { chapters: MapChapter[]; initialChapter: number };

/**
 * Chapter list on the left (practice first, then the tests' own chapters), that chapter's levels on
 * the right. Phones: the levels on top, the list under them; picking a chapter scrolls back up.
 */
export function LevelMap({ chapters, initialChapter }: LevelMapProps) {
  const [selected, setSelected] = useState(initialChapter);
  const levels = useRef<HTMLElement>(null);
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
                onClick={() => {
                  setSelected(index);
                  levels.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                }}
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
      <section ref={levels} className={`${PANEL} space-y-6 p-4 max-md:order-first sm:p-8`}>
        <h2 className="font-display text-2xl font-black [overflow-wrap:anywhere] sm:text-4xl">
          {chapter.title}
        </h2>
        {chapter.tiles.length === 0 ? (
          <p className="text-white/50">
            Удахгүй — энэ бүлгийн жолоодлогын даалгавар бэлтгэгдэж байна.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3 tiny:grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]! sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {chapter.tiles.map((tile) => (
              <LevelCard key={tile.id} tile={tile} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
