// Бүлэг 10 — хөдөлгөөний эрчим их, бүх эгнээ дүүрэн: эгнээгээ солихгүй. Зөвхөн эргэх, буцаж эргэх,
// зогсох, саад тойрох үед эгнээ сольж болно.
import { REASON } from '../common';
import { column, plus } from '../tiles';
import type { SimLevel, TrafficDef } from '../types';

const BASE = { chapter: 10, limitKmh: 60, timeLimitS: 150 } as const;
const JAM_LAW =
  'Хөдөлгөөний эрчим ихтэй, бүх эгнээ дүүрэн үед зөвхөн эргэх, буцаж эргэх, зогсох буюу саад тойрохын тулд эгнээ сольж болно. Чигээрээ явахын тулд эгнээ солихыг хориглоно.';

/** A slow queue in `lane` filling rows 1–`lastRow`: two cars a row, set off together. */
function queue(lane: number, speedKmh: number, lastRow: number): TrafficDef[] {
  return Array.from({ length: lastRow }, (_, i) => i + 1).flatMap((row) =>
    [0, 3].map((delayS): TrafficDef => ({
      id: `queue${lane}-${row}-${delayS}`,
      kind: 'car',
      route: { at: [0, row], dir: 'n', lane },
      speedKmh,
      delayS,
    })),
  );
}

export const JAM: SimLevel[] = [
  {
    ...BASE,
    id: '10.22',
    position: 22,
    title: 'Түгжрэлд эгнээгээ бүү соль',
    task: 'Хоёр эгнээ хоёулаа дүүрэн, машинууд удаан урагшилж байна. Та чигээрээ явна: баруун эгнээ жаахан хурдан явж байсан ч эгнээгээ бүү соль. Зүүн эгнээндээ дараалалдаа явж замын төгсгөлд хүр.',
    law: { clause: null, text: JAM_LAW },
    tiles: column([0, 1, 2, 3, 4, 5], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1 },
    flawRoute: { laneChange: { afterM: 50, lane: 0 } },
    traffic: [...queue(0, 15, 4), ...queue(1, 10, 4)],
    rules: ['jamLane', 'signal'],
    flaw: 'wrongLane',
    flawReason: 'Түгжрэлтэй үед шаардлагагүй эгнээ сольлоо.',
    questions: ['10.44'],
  },
  {
    ...BASE,
    id: '10.23',
    position: 23,
    title: 'Түгжрэлд эргэхийн тулд эгнээ солих',
    task: 'Бүх эгнээ дүүрэн. Уулзварт баруун тийш эргэнэ: эргэхийн тулд эгнээ сольж болно. Баруун дохио (E) асааж, баруун эгнээнд зай гармагц шилжээд, уулзварт баруун тийш эргэ.',
    law: { clause: null, text: JAM_LAW },
    tiles: plus(4, { control: 'none' }, { lanes: 2 }),
    player: {
      at: [0, 0],
      dir: 'n',
      lane: 1,
      laneChange: { afterM: 60, lane: 0 },
      turns: ['right'],
    },
    traffic: [...queue(0, 15, 3), ...queue(1, 10, 3)],
    rules: ['jamLane', 'signal', 'laneForTurn'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
    questions: ['10.75'],
  },
];
