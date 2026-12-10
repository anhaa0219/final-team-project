import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import { ghostDrive } from './ghost';

describe.each(SIM_LEVELS.map((level) => [level.id, level] as const))('level %s', (_, level) => {
  it('passes when driven carefully', () => {
    expect(ghostDrive(level)).toMatchObject({ status: 'passed', reason: 'Зөв жолоодлоо!' });
  });

  it('fails for its own mistake', () => {
    expect(ghostDrive(level, level.flaw)).toMatchObject({
      status: 'failed',
      reason: level.flawReason,
    });
  });

  it('explains the task and the rule', () => {
    expect(level.task.length).toBeGreaterThan(20);
    expect(level.law.text.length).toBeGreaterThan(20);
  });
});
