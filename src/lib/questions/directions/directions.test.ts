import { describe, expect, it } from 'vitest';
import { DIRECTION_QUESTIONS } from '@/lib/questions/directions';
import { hasScene } from '@/lib/questions/types';

const RIGHT = '#1f9d55';
const lettersOf = (option: string) =>
  (/\(([^)]+)\)$/.exec(option)?.[1] ?? '').split(', ').sort().join();

describe('direction questions', () => {
  it('are drawn, and their ids are unique', () => {
    expect(DIRECTION_QUESTIONS.every(hasScene)).toBe(true);
    expect(new Set(DIRECTION_QUESTIONS.map((question) => question.id)).size).toBe(
      DIRECTION_QUESTIONS.length,
    );
  });

  it('colour green exactly the arrows the right option names', () => {
    for (const question of DIRECTION_QUESTIONS.filter(hasScene)) {
      const green = (question.arrows ?? [])
        .filter((arrow) => arrow.phase === 'answer' && arrow.color === RIGHT)
        .map((arrow) => arrow.label)
        .sort()
        .join();
      expect(green, question.id).toBe(lettersOf(question.options[question.answer] ?? ''));
    }
  });
});
