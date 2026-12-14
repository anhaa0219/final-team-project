import { describe, expect, it } from 'vitest';
import type { SimLevel, Tile } from '@/lib/simLevels/types';
import { ghostDrive } from '../ghost';
import { arrowFor } from '../traffic/lights';

const RED_FOR_NS = { greenS: 12, offsetS: 16, arrow: 'right' as const };
const tiles: Tile[] = [
  { kind: 'cross', at: [0, 2], control: 'light' },
  ...[0, 1, 3, 4].map((row): Tile => ({ kind: 'road', at: [0, row], axis: 'ns' })),
  ...[-2, -1, 1, 2].map((col): Tile => ({ kind: 'road', at: [col, 2], axis: 'ew' })),
];

function level(over: Partial<SimLevel>): SimLevel {
  return {
    id: 't.1',
    chapter: 0,
    position: 1,
    title: '',
    task: '',
    law: { clause: null, text: '' },
    limitKmh: 60,
    tiles,
    light: RED_FOR_NS,
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    rules: ['redLight', 'yieldVehicle'],
    flaw: 'noYield',
    flawReason: '',
    ...over,
  };
}

describe('green arrow', () => {
  it('is lit for north–south approaches while their main light is red', () => {
    expect(arrowFor(RED_FOR_NS, 'n', 0)).toBe('right');
    expect(arrowFor(RED_FOR_NS, 'n', 20)).toBeNull(); // main green
    expect(arrowFor(RED_FOR_NS, 'e', 0)).toBeNull();
  });

  it('lets a right turn go on red with the arrow (no arrow: over 27 s)', () => {
    expect(ghostDrive(level({ timeLimitS: 24 })).status).toBe('passed');
  });

  it('is not a green light for going straight', () => {
    expect(ghostDrive(level({ player: { at: [0, 0], dir: 'n' } }), 'runRed').reason).toBe(
      'Улаан гэрлээр гарлаа.',
    );
  });

  it('a right turn on the arrow gives way to a car from the left on its green', () => {
    const fromLeft = level({
      traffic: [
        {
          id: 'left',
          kind: 'car',
          route: { at: [-2, 2], dir: 'e' },
          speedKmh: 40,
          startAtPlayerM: 20,
        },
      ],
    });
    expect(ghostDrive(fromLeft).status).toBe('passed');
    expect(ghostDrive(fromLeft, 'noYield').reason).toBe(
      'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
    );
  });
});
