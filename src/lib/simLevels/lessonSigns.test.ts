import { describe, expect, it } from 'vitest';
import { SIM_LEVELS } from '@/lib/simLevels';

const startSigns = (id: string) => {
  const level = SIM_LEVELS.find((l) => l.id === id);
  if (!level) throw new Error(`no level ${id}`);
  const start = level.tiles.find(
    (tile) => tile.at[0] === level.player.at[0] && tile.at[1] === level.player.at[1],
  );
  return start?.signs ?? [];
};

describe('lesson signs at the start of the road', () => {
  it.each(['5.15', '5.18', '11.6'])('level %s starts outside the settlement (5.4)', (id) => {
    expect(startSigns(id)[0]).toEqual({ type: 'endTown', dir: 'n' });
  });

  it.each(['11.7', '19.1', '19.2', '19.3', '19.4', '19.5', '19.6'])(
    'level %s starts on a motorway (5.1)',
    (id) => {
      expect(startSigns(id)[0]).toEqual({ type: 'motorway', dir: 'n' });
    },
  );

  it('keeps the 70 sign of level 19.1 behind the motorway sign', () => {
    expect(startSigns('19.1')).toEqual([
      { type: 'motorway', dir: 'n' },
      { type: 'speed70', dir: 'n' },
    ]);
  });

  it('starts the school zone of level 13.9 with 5.25, ahead of its own signs', () => {
    const level = SIM_LEVELS.find((l) => l.id === '13.9');
    const zoneStart = level?.tiles.find((tile) => tile.at[0] === 0 && tile.at[1] === 1);
    expect(zoneStart?.signs).toEqual([
      { type: 'schoolZone', dir: 'n' },
      { type: 'children', dir: 'n' },
      { type: 'speed20', dir: 'n' },
    ]);
  });

  it.each(['13.1', '13.4'])('level %s drops off under "no parking" (2.28)', (id) => {
    expect(startSigns(id)).toEqual([{ type: 'noParking', dir: 'n' }]);
  });
});
