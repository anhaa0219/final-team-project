// Бүлэг 10 — хашаа руу эргэх гэж дараалал тойрохгүй: ээлжээ хүлээнэ.
import { oncoming, REASON } from '../common';
import { withDriveway } from '../driveways';
import { column } from '../tiles';
import type { SimLevel, TrafficDef } from '../types';

/** A car of the queue standing on column 0 before the driveway; the first one moves on later. */
const queued = (id: string, delayS: number, extra: Partial<TrafficDef> = {}): TrafficDef => ({
  id,
  kind: 'car',
  route: { at: [0, 1], dir: 'n' },
  speedKmh: 30,
  delayS,
  ...extra,
});

export const YARDS: SimLevel[] = [
  {
    chapter: 10,
    limitKmh: 60,
    id: '10.20',
    position: 20,
    title: 'Хашаа руу эргэхдээ дараалал тойрохгүй',
    task: 'Зүүн гар талын хашаа руу эргэнэ. Урд машинууд дараалан зогсож байна: эсрэг урсгалын эгнээгээр тойрч болохгүй. Ээлжээ хүлээж, зүүн дохио (Q) асааж эргэ.',
    law: {
      clause: null,
      text: 'Эсрэг урсгалын эгнээгээр явж дараалал тойрохыг хориглоно, түгжрэлтэй үед ч. Хашаа руу эргэх бол дараалалдаа ээлжээ хүлээнэ.',
    },
    tiles: withDriveway(column([0, 1, 2, 3, 4, 5]), 2, 'left'),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [
      queued('q0', 0, { stopAtM: 75, goAfterS: 16 }),
      queued('q1', 1),
      queued('q2', 2),
      ...oncoming(5, 2, 5),
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'oncomingLane',
    flawReason: REASON.oncoming,
    questions: ['10.11'],
  },
];
