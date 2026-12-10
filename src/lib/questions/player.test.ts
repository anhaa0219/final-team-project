import { describe, expect, it } from 'vitest';
import { pickPlayer } from '@/lib/questions/player';
import type { ActorDef, Question } from '@/lib/questions/types';

const BASE: Question = {
  id: 'q9.1',
  question: 'Аль нь давуу эрхтэй вэ?',
  options: ['А', 'Б'],
  answer: 0,
  explanation: '',
  topic: 9,
};

function car(id: string, withAnswer: boolean, kind: ActorDef['kind'] = 'car'): ActorDef {
  return {
    id,
    kind,
    color: '#fff',
    path: [
      [0, 20],
      [0, 10],
    ],
    speed: 4,
    answer: withAnswer ? { path: [[0, -20]] } : undefined,
  };
}

describe('pickPlayer', () => {
  it('picks the driver-camera actor when it has a correct move', () => {
    const question = {
      ...BASE,
      camera: { driver: 'me' },
      actors: [car('other', true), car('me', true)],
    };
    expect(pickPlayer(question)?.id).toBe('me');
  });

  it('falls back to the first car with a correct move when the driver has none', () => {
    const question = {
      ...BASE,
      camera: { driver: 'me' },
      actors: [car('me', false), car('ped', true, 'ped'), car('blue', true)],
    };
    expect(pickPlayer(question)?.id).toBe('blue');
  });

  it('returns null when only a pedestrian has a correct move', () => {
    const question = {
      ...BASE,
      camera: {
        pos: [0, 5, 30] as [number, number, number],
        look: [0, 0, 0] as [number, number, number],
      },
      actors: [car('ped', true, 'ped'), car('parked', false)],
    };
    expect(pickPlayer(question)).toBeNull();
  });

  it('returns null for a text-only question', () => {
    expect(pickPlayer(BASE)).toBeNull();
  });
});
