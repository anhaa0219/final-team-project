import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';
import type { SimLevel } from '@/lib/simLevels/types';
import { buildLevelMap } from './levelMap';
import { signSpots } from './props';
import { pointAlong, routePath } from './route';
import { noStopKerbs } from './stopZones';
import { onAsphalt } from './surface';

const levelById = (id: string): SimLevel => {
  const level = SIM_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`no level ${id}`);
  return level;
};

/** "type(+plate)@metres" along a level whose player drives straight north. */
const zoneSigns = (id: string) => {
  const level = levelById(id);
  const map = buildLevelMap(level);
  const start = pointAlong(routePath(map, level.player), 0);
  return map.extraSpots.map((spot) => {
    expect(spot.face).toBe('south');
    return `${spot.type}${spot.below ? `+${spot.below}` : ''}@${Math.round(start.z - spot.z)}`;
  });
};

describe('signs of the no-stopping stretches', () => {
  it('starts each stretch with 2.27 and ends it with 2.27 over an "end" plate (13.10)', () => {
    expect(zoneSigns('13.10')).toEqual([
      'noStopping@38',
      'noStopping+plateEnd@82',
      'noStopping@118',
      'noStopping+plateEnd@162',
    ]);
  });

  it('uses 2.28 where only a long stop is forbidden (16.9)', () => {
    expect(zoneSigns('16.9')).toEqual(['noParking@74']);
  });

  it('needs no end sign where the stretch runs up to a railway crossing (16.8)', () => {
    expect(zoneSigns('16.8')).toEqual(['noStopping@74']);
  });

  it('starts a stretch that begins at a junction just past it, and lets the next sign end it (13.7)', () => {
    expect(zoneSigns('13.7')).toEqual(['noStopping@106']);
  });

  it('keeps both posts clear of the zebra sign and of the sign the stretch keeps in view (13.8)', () => {
    expect(zoneSigns('13.8')).toEqual(['noStopping@55', 'noStopping+plateEnd@86']);
  });

  it('signs the zebra and the 5 m before it (13.2)', () => {
    expect(zoneSigns('13.2')).toEqual(['noStopping@131', 'noStopping+plateEnd@146']);
  });

  it('adds nothing where the level signs the stretch itself (13.6)', () => {
    expect(zoneSigns('13.6')).toEqual([]);
  });
});

describe('kerb markings of the no-stopping stretches', () => {
  it('paints a solid yellow line where stopping is forbidden', () => {
    expect(noStopKerbs(levelById('13.10'))).toEqual([
      { fromM: 40, toM: 80, dashed: false },
      { fromM: 120, toM: 160, dashed: false },
    ]);
  });

  it('paints a dashed yellow line where only a long stop is forbidden', () => {
    expect(noStopKerbs(levelById('16.9'))).toEqual([{ fromM: 76, toM: 174, dashed: true }]);
  });
});

describe('every level', () => {
  it.each(SIM_LEVELS.filter((level) => level.goal?.bannedM).map((level) => [level.id, level]))(
    '%s stands its stretch signs on the pavement, clear of the other signs',
    (_, level) => {
      const map = buildLevelMap(level);
      const zone = map.extraSpots;
      const others = signSpots(map).filter(
        (spot) => !zone.some((own) => own.x === spot.x && own.z === spot.z),
      );
      for (const spot of zone) {
        expect(onAsphalt(map, spot.x, spot.z, 0.3)).toBe(false);
        for (const other of others) {
          expect(Math.hypot(other.x - spot.x, other.z - spot.z)).toBeGreaterThanOrEqual(1.5);
        }
      }
    },
  );
});
