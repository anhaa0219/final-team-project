// Бүлэг 9 — эгнээний сум ба эргэх байрлал: сумны заасан чигээр, ойрын эгнээ рүү эргэнэ.
import { GREEN_WAVE, REASON } from '../common';
import { plus, signAt } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 9, limitKmh: 60 } as const;
const ARROW_LAW =
  'Эгнээн дээрх сум, "Эгнээгээр явах чиг" тэмдгийн заасан чигт л явна. Хэд хэдэн эгнээнээс эргэхийг зөвшөөрсөн бол эгнээ бүр өөрийн байрлалаа хадгалан хөндлөн замын харгалзах эгнээ рүү орно.';

export const LANES: SimLevel[] = [
  {
    ...BASE,
    id: '9.13',
    position: 13,
    title: '"Зөвхөн баруун тийш": хоёр эгнээнээс',
    task: '"Зөвхөн баруун тийш" тэмдэг, хоёр эгнээнд баруун сум. Та зүүн эгнээнээс баруун тийш (E) эргэж, хөндлөн замын зүүн эгнээ рүү орно — баруун эгнээний машин зэрэгцэн эргэнэ. Хоёулаа зөв.',
    law: { clause: null, text: ARROW_LAW },
    tiles: signAt(
      plus(2, { control: 'none', arrows: { n: [['right'], ['right']] } }, { lanes: 2 }),
      [0, 1],
      [{ type: 'rightOnly', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n', lane: 1, turns: ['right'] },
    traffic: [
      {
        id: 'car',
        kind: 'car',
        route: { at: [0, 1], dir: 'n', lane: 0, turns: ['right'] },
        speedKmh: 30,
        startAtPlayerM: 30,
      },
    ],
    rules: ['laneArrow', 'signal'],
    flaw: 'wrongTurn',
    flawReason: REASON.wrongTurn,
    questions: ['9.50'],
  },
  {
    ...BASE,
    id: '9.14',
    position: 14,
    title: 'Баруун сумтай эгнээнээс чигээрээ биш',
    task: 'Таны эгнээний сум зөвхөн баруун тийш заажээ. Уулзвараар чигээрээ гарах тул зүүн дохио (Q) асааж, чигээрээ сумтай зүүн эгнээнд шилж.',
    law: { clause: null, text: ARROW_LAW },
    tiles: plus(
      2,
      { control: 'light', arrows: { n: [['right'], ['straight', 'left']] } },
      { lanes: 2 },
    ),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 15, lane: 1 } },
    light: GREEN_WAVE,
    rules: ['laneArrow', 'signal', 'redLight'],
    flaw: 'wrongLane',
    flawReason: REASON.laneArrow,
    questions: ['9.52'],
  },
  {
    ...BASE,
    id: '9.15',
    position: 15,
    title: 'Баруун тийш: баруун эгнээнээс баруун эгнээ рүү',
    task: 'Баруун тийш эргэнэ. Баруун дохио (E) асааж хамгийн баруун эгнээнд шилж, эргэхдээ хөндлөн замын хамгийн баруун (ойрын) эгнээ рүү ор.',
    law: {
      clause: null,
      text: 'Баруун тийш эргэхдээ зорчих хэсгийн хамгийн баруун захын эгнээнээс эргэж, хөндлөн замын баруун захын эгнээ рүү орно. Шууд зүүн эгнээ рүү орохыг хориглоно.',
    },
    tiles: plus(2, { control: 'light' }, { lanes: 2 }),
    player: {
      at: [0, 0],
      dir: 'n',
      lane: 1,
      laneChange: { afterM: 15, lane: 0 },
      turns: ['right'],
    },
    light: GREEN_WAVE,
    rules: ['laneForTurn', 'signal', 'redLight'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
    questions: ['9.54', '9.56'],
  },
  {
    ...BASE,
    id: '9.16',
    position: 16,
    title: 'Ачааны машинтай зэрэгцэн зүүн тийш',
    task: 'Хоёр эгнээнд зүүн сум байна. Та баруун эгнээнээс, ачааны машин зүүн эгнээнээс зэрэгцэн зүүн тийш эргэнэ: та хөндлөн замын гадна (баруун) эгнээ рүү ор. Зүүн дохио (Q) асаа.',
    law: { clause: null, text: ARROW_LAW },
    tiles: plus(
      2,
      { control: 'light', arrows: { n: [['straight', 'left'], ['left']] } },
      { lanes: 2 },
    ),
    player: { at: [0, 0], dir: 'n', lane: 0, turns: ['left'] },
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [0, 1], dir: 'n', lane: 1, turns: ['left'] },
        speedKmh: 30,
        startAtPlayerM: 30,
      },
    ],
    light: GREEN_WAVE,
    rules: ['laneArrow', 'signal', 'redLight'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
    questions: ['9.58'],
  },
];
