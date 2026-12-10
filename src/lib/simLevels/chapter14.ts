// Бүлэг 14 — Уулзвар нэвтрэх. (14.4 тойрог — 2-р үе шатанд, тойргийн замын хэсэгтэй хамт.)
import { plus } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 14, limitKmh: 60 } as const;

export const CHAPTER_14: SimLevel[] = [
  {
    ...BASE,
    id: '14.1',
    position: 1,
    title: 'Баруун гарын дүрэм',
    task: 'Тэмдэг, гэрэлгүй уулзвараар шулуун гар. Баруун талаас ирж буй машинд зам тавь.',
    law: {
      clause: null,
      text: 'Тэмдэг, гэрлэн дохиогүй (тэнцүү) замын уулзварт баруун талаас ойртож буй тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'right',
        kind: 'car',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 40,
        startAtPlayerM: 18,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
  },
  {
    ...BASE,
    id: '14.2',
    position: 2,
    title: 'Гол зам',
    task: '"Зам тавьж өг" тэмдэгтэй замаас уулзвараар шулуун гар. Гол замаар явж буй машинд зам тавь — зүүн талаас ирж байсан ч.',
    law: {
      clause: null,
      text: '"Зам тавьж өг" тэмдэгтэй замаас гарахдаа гол замаар явж буй бүх тээврийн хэрэгсэлд зам тавина. Тэмдэг баруун гарын дүрмээс давуу.',
    },
    tiles: plus(2, {
      control: 'main',
      mainAxis: 'ew',
      signs: [
        { type: 'giveWay', dir: 'n' },
        { type: 'giveWay', dir: 's' },
        { type: 'mainRoad', dir: 'e' },
        { type: 'mainRoad', dir: 'w' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'main',
        kind: 'car',
        route: { at: [-2, 2], dir: 'e' },
        speedKmh: 50,
        startAtPlayerM: 30,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
  },
  {
    ...BASE,
    id: '14.3',
    position: 3,
    title: 'Зүүн эргэхдээ зам тавих',
    task: 'Зүүн дохио (Q) асааж, ногоон гэрлээр зүүн тийш эргэ. Эсрэгээс шулуун явж буй машинуудыг эхэлж өнгөрөө.',
    law: {
      clause: null,
      text: 'Ногоон гэрлээр зүүн тийш эргэхдээ эсрэг чиглэлээс шулуун болон баруун тийш явж буй тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: plus(2, { control: 'light' }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    light: { greenS: 40, offsetS: 0 },
    traffic: [
      {
        id: 'oncoming1',
        kind: 'car',
        route: { at: [0, 4], dir: 's' },
        speedKmh: 45,
        startAtPlayerM: 25,
      },
      {
        id: 'oncoming2',
        kind: 'car',
        route: { at: [0, 4], dir: 's' },
        speedKmh: 45,
        startAtPlayerM: 37,
      },
    ],
    rules: ['yieldVehicle', 'redLight', 'signal'],
    flaw: 'noYield',
    flawReason: 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
  },
];
