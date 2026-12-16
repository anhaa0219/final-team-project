// Бүлэг 10 — эсрэг хөдөлгөөнтэй гурван эгнээтэй зам: дунд эгнээ зөвхөн гүйцэх, зүүн тийш (буцаж)
// эргэхэд; нэг чигийн замаас зүүн тийш зүүн захаас.
import { REASON } from '../common';
import { column, plus, withRows } from '../tiles';
import type { SimLevel, Tile } from '../types';

const BASE = { chapter: 10, limitKmh: 60 } as const;
const MIDDLE_LAW =
  'Эсрэг хөдөлгөөнтэй гурван эгнээтэй замын дунд эгнээгээр зөвхөн гүйцэж түрүүлэх, саад тойрох, зүүн тийш буюу буцаж эргэх үед явна. Хамгийн зүүн эгнээ эсрэг урсгалынх.';

/** Every tile a three-lane road: two-way, the middle lane shared. */
const threeLane = (tiles: Tile[]): Tile[] => tiles.map((tile) => ({ ...tile, middle: true }));

export const MIDDLE: SimLevel[] = [
  {
    ...BASE,
    id: '10.12',
    position: 12,
    title: 'Гурван эгнээтэй зам: баруун эгнээгээр',
    task: 'Эсрэг хөдөлгөөнтэй гурван эгнээтэй замаар уулзварыг чигээрээ нэвтэрнэ. Баруун эгнээгээр яв: дунд эгнээгээр байнга явж болохгүй.',
    law: { clause: null, text: MIDDLE_LAW },
    tiles: threeLane(plus(4, { control: 'none' }, { arm: 3 })),
    player: { at: [0, 0], dir: 'n' },
    flawRoute: { lane: 1 },
    traffic: [{ id: 'oncoming', kind: 'car', route: { at: [0, 7], dir: 's' }, speedKmh: 45 }],
    rules: ['middleLane'],
    flaw: 'wrongLane',
    flawReason: REASON.middleLane,
    questions: ['10.14', '10.15', '10.21', '10.27'],
  },
  {
    ...BASE,
    id: '10.13',
    position: 13,
    title: 'Дунд эгнээгээр гүйцэж түрүүлэх',
    task: 'Урд удаан машин явна. Гүйцэж түрүүлэхийн тулд зүүн дохио (Q) асааж дунд эгнээ рүү ор, гүйцээд баруун дохио (E) асааж баруун эгнээндээ буц.',
    law: { clause: null, text: MIDDLE_LAW },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7, 8], { middle: true }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [{ id: 'slow', kind: 'car', route: { at: [0, 1], dir: 'n' }, speedKmh: 25 }],
    passing: [{ fromM: 60, toM: 340, allowed: true }],
    rules: ['middleLane', 'signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['10.17', '10.16'],
  },
  {
    ...BASE,
    id: '10.14',
    position: 14,
    title: 'Дунд эгнээнээс зүүн тийш',
    task: 'Гурван эгнээтэй замаас уулзварт зүүн тийш эргэнэ. Зүүн дохио (Q) асааж дунд эгнээнд шилж, тэндээсээ эргэ — хамгийн зүүн эгнээ эсрэг урсгалынх.',
    law: { clause: null, text: MIDDLE_LAW },
    tiles: threeLane(plus(3, { control: 'none' })),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 40, lane: 1 }, turns: ['left'] },
    rules: ['laneForTurn', 'signal', 'middleLane'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
    questions: ['10.22', '10.23', '10.28'],
  },
  {
    ...BASE,
    id: '10.15',
    position: 15,
    title: 'Нэг чигийн замаас зүүн тийш',
    task: 'Нэг чигийн хөдөлгөөнтэй замаас уулзварт зүүн тийш эргэнэ. Зүүн дохио (Q) асааж зорчих хэсгийн зүүн захын эгнээнд байрлаад эргэ.',
    law: {
      clause: null,
      text: 'Нэг чигийн хөдөлгөөнтэй замаас зүүн тийш эргэхдээ зорчих хэсгийн зүүн захад байрлана.',
    },
    tiles: withRows(plus(2, { control: 'none' }), [0, 1, 3, 4], { oneWay: 'n' }),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 20, lane: 1 }, turns: ['left'] },
    rules: ['laneForTurn', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
    questions: ['10.2'],
  },
];
