// Бүлэг 2 — Механикжсан тээврийн хэрэгслийн ангилал: автобус, ачааны машинтай замаа хуваалцах.
import { GREEN_WAVE, leader, REASON } from './common';
import { column, plus, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 2, limitKmh: 60 } as const;

export const CHAPTER_2: SimLevel[] = [
  {
    ...BASE,
    id: '2.1',
    position: 1,
    title: 'Автобусны араас',
    task: 'Урд чинь хотын автобус удаан явж байна. Түүний араас дор хаяж 1 секундийн зай барьж яв.',
    law: {
      clause: null,
      text: 'Автобус бол "D" ангиллын тээврийн хэрэгсэл: урт, хүнд, огцом зогсдог. Араас нь явахдаа зайгаа нэмэгдүүл.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7, 8]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('bus', 30)],
    rules: ['followDistance'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
  },
  {
    ...BASE,
    id: '2.2',
    position: 2,
    title: 'Эсрэгээс ачааны машин',
    task: 'Зүүн дохио (Q) асааж, ногоон гэрлээр зүүн тийш эргэ. Эсрэгээс шулуун ирж буй ачааны машиныг эхэлж өнгөрөө.',
    law: {
      clause: null,
      text: 'Ачааны машин ("C" ангилал) урт, удаан зогсдог. Зүүн тийш эргэхдээ эсрэгээс шулуун явж буй бүх тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: plus(2, { control: 'light' }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    light: GREEN_WAVE,
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [0, 4], dir: 's' },
        speedKmh: 40,
        startAtPlayerM: 25,
      },
    ],
    rules: ['yieldVehicle', 'redLight', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '2.3',
    position: 3,
    title: 'Буудалд зогссон автобус',
    task: 'Баруун эгнээнд автобус зогсож байна. Зүүн дохио (Q) асааж, зүүн эгнээнд шилжээд түүнийг тойр.',
    law: {
      clause: null,
      text: 'Зогссон автобусыг тойрохдоо эгнээ солих тул урьдчилан дохио өгч, зүүн эгнээ чөлөөтэй эсэхийг шалгана.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 20, lane: 1 } },
    traffic: [
      {
        id: 'bus',
        kind: 'bus',
        route: { at: [0, 2], dir: 'n', lane: 0 },
        speedKmh: 20,
        stopAtM: 20,
      },
    ],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '2.4',
    position: 4,
    title: 'Баруун талаас ачааны машин',
    task: 'Тэнцүү замын уулзвар. Баруун талаас ачааны машин ирж байна: том ч бай, жижиг ч бай баруун талынх давуу. Зам тавьж шулуун гар.',
    law: {
      clause: null,
      text: 'Уулзвар нэвтрэх журам тээврийн хэрэгслийн ангиллаас үл хамаарна: тэнцүү замын уулзварт баруун талаас ирж буйд зам тавина.',
    },
    tiles: signAt(plus(2, { control: 'none' }), [0, 1], [{ type: 'equalCross', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'truck',
        kind: 'truck',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 35,
        startAtPlayerM: 18,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '2.5',
    position: 5,
    title: 'Автобусны цаана гарц',
    task: 'Зүүн эгнээнд автобус гарцын өмнө зогсчээ. Цаанаас нь хүн гарч ирж магадгүй: хурдаа бууруулж, гарц чөлөөтэй болсны дараа яв.',
    law: {
      clause: null,
      text: 'Том тээврийн хэрэгсэл гарцын өмнө зогссон бол цаана нь явган хүн харагдахгүй байж болно. Зогсож, гарцаар хүн гарахгүй гэдэгт итгэлтэй болсны дараа явна.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5], { lanes: 2 }), [3], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'bus',
        kind: 'bus',
        route: { at: [0, 1], dir: 'n', lane: 1 },
        speedKmh: 30,
        stopAtM: 90,
      },
    ],
    walkers: [{ id: 'walker', crosswalk: 0, fromSide: 'left', triggerM: 62 }],
    rules: ['yieldPedestrian'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
];
