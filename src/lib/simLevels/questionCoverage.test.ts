import { describe, expect, it } from 'vitest';
import { BANK } from '@/lib/questions/bank';
import { SIM_LEVELS } from '@/lib/simLevels';
import { DRIVABLE, PENDING } from './questionCoverage';

const covered = SIM_LEVELS.flatMap((level) => level.questions ?? []);

describe('test questions in the simulation', () => {
  it('lists 489 drivable questions, each in the test bank', () => {
    expect(new Set(DRIVABLE).size).toBe(489);
    expect(DRIVABLE).toHaveLength(489);
    const bankIds = new Set(BANK.map((question) => question.id));
    expect(DRIVABLE.filter((id) => !bankIds.has(`q${id}`))).toEqual([]);
  });

  it('covers each question at most once, and only drivable ones', () => {
    expect(covered).toHaveLength(new Set(covered).size);
    expect(covered.filter((id) => !DRIVABLE.includes(id))).toEqual([]);
  });

  it('keeps every drivable question either covered by a level or pending', () => {
    expect(PENDING.filter((id) => covered.includes(id))).toEqual([]);
    expect([...covered, ...PENDING].sort()).toEqual([...DRIVABLE].sort());
  });
});
