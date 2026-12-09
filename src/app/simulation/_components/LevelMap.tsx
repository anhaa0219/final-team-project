'use client';
import { useMemo, useState } from 'react';
import { CATEGORIES, isUnlocked, lessonsOfCategory, LESSONS_PER_CATEGORY } from '@/lib/lessons';
import { PANEL } from '@/lib/ui';
import { LevelTile } from './LevelTile';

/** Category list on the left, that category's 40 lessons on the right. */
export function LevelMap({ passedLessons }: { passedLessons: number[] }) {
  const passed = useMemo(() => new Set(passedLessons), [passedLessons]);
  const [selected, setSelected] = useState(0);
  const lessons = lessonsOfCategory(selected);

  return (
    <div className="grid gap-10 md:grid-cols-[18rem_1fr]">
      <ol className={`${PANEL} max-h-[70dvh] space-y-1 overflow-y-auto p-3`}>
        {CATEGORIES.map((name, index) => {
          const done = lessonsOfCategory(index).filter((lesson) => passed.has(lesson)).length;
          const isActive = index === selected;
          return (
            <li key={name}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                className={`flex w-full items-baseline gap-3 rounded-xl border px-3 py-2 text-left transition ${
                  isActive
                    ? 'border-brand text-brand'
                    : 'border-transparent text-white/55 hover:border-white/20 hover:text-white'
                }`}
              >
                <span className="w-6 text-xs tabular-nums text-white/40">{index + 1}</span>
                <span className="flex-1">{name}</span>
                <span className="text-xs tabular-nums text-white/40">
                  {done}/{LESSONS_PER_CATEGORY}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <section className={`${PANEL} space-y-6 p-8`}>
        <h2 className="font-display text-4xl font-black">{CATEGORIES[selected]}</h2>
        <div className="grid grid-cols-5 gap-3 sm:grid-cols-8">
          {lessons.map((lesson, i) => (
            <LevelTile
              key={lesson}
              lessonNumber={lesson}
              position={i + 1}
              state={passed.has(lesson) ? 'passed' : isUnlocked(lesson, passed) ? 'open' : 'locked'}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
