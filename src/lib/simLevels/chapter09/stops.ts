// Бүлэг 9 — буудлын хэсэгт буцаж эргэхгүй.
import { REASON } from '../common';
import { column, signAt, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 9, limitKmh: 60 } as const;

export const STOPS: SimLevel[] = [
  {
    ...BASE,
    id: '9.17',
    position: 17,
    title: 'Автобусны буудлын хэсэгт буцаж эргэхгүй',
    task: 'Буцаад гэр лүүгээ явна. Автобусны буудлын хэсэгт буцаж эргэж болохгүй: буудлыг өнгөрөөд, ногоон хайрцгийн дараа эргэ.',
    law: {
      clause: null,
      text: 'Чиглэлийн тээврийн буудлын хэсэгт буцаж эргэхийг хориглоно: эргэж буй машин буудлаас хөдлөх автобус, зорчигчдод саад болно.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5]), [2], { busStop: true }),
      [0, 2],
      [{ type: 'busStop', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n', uTurnAtM: 175 },
    noUTurnM: [[70, 130]],
    rules: [],
    flaw: 'badUTurn',
    flawReason: REASON.uTurn,
    questions: ['9.66'],
  },
];
