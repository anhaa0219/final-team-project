// Бүлэг 9 — Хөдөлгөөн эхлэх болон чиг өөрчлөх: эргэх, эгнээ солихдоо бусдад зам тавих.
import { GREEN_WAVE, REASON } from './common';
import { column, plus, signAt } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 9, limitKmh: 60 } as const;

export const CHAPTER_9: SimLevel[] = [
  {
    ...BASE,
    id: '9.1',
    position: 1,
    title: 'Зүүн эргэхэд эсрэг урсгал',
    task: 'Тэнцүү замын уулзвараас зүүн тийш эргэнэ (Q). Эсрэгээс шулуун ирж буй машиныг эхэлж өнгөрөө.',
    law: {
      clause: null,
      text: 'Зүүн тийш эргэх, буцаж эргэхдээ эсрэг чиглэлээс шулуун болон баруун тийш явж буй тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [
      {
        id: 'oncoming',
        kind: 'car',
        route: { at: [0, 4], dir: 's' },
        speedKmh: 45,
        startAtPlayerM: 25,
      },
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '9.2',
    position: 2,
    title: 'Баруун эргэх байрлал',
    task: 'Гол замын зүүн эгнээнд явж байна. Баруун дохио (E) асааж баруун эгнээнд урьдчилан шилж, уулзвараас баруун тийш эргэ.',
    law: {
      clause: null,
      text: 'Баруун тийш эргэхийн өмнө зорчих хэсгийн хамгийн баруун захын эгнээнд урьдчилан байрлана.',
    },
    tiles: signAt(
      plus(
        2,
        {
          control: 'main',
          mainAxis: 'ns',
          signs: [
            { type: 'giveWay', dir: 'e' },
            { type: 'giveWay', dir: 'w' },
          ],
        },
        { lanes: 2 },
      ),
      [0, 1],
      [{ type: 'mainRoad', dir: 'n' }],
    ),
    player: {
      at: [0, 0],
      dir: 'n',
      lane: 1,
      laneChange: { afterM: 15, lane: 0 },
      turns: ['right'],
    },
    rules: ['laneForTurn', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.turnLane,
  },
  {
    ...BASE,
    id: '9.3',
    position: 3,
    title: 'Эргэхдээ гарцанд',
    task: 'Ногоон гэрлээр баруун тийш эргэнэ (E). Эргэж орох замын гарцаар хүн гарч байна: зам тавь.',
    law: {
      clause: null,
      text: 'Эргэхдээ эргэж орох замын зорчих хэсгийг хөндлөн гарч буй явган зорчигчид зам тавина.',
    },
    tiles: plus(2, { control: 'light', crosswalks: true }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    light: GREEN_WAVE,
    walkers: [{ id: 'walker', crosswalk: 1, fromSide: 'left', triggerM: 30 }],
    rules: ['yieldPedestrian', 'signal', 'redLight'],
    flaw: 'noYield',
    flawReason: REASON.yieldWalker,
  },
  {
    ...BASE,
    id: '9.4',
    position: 4,
    title: 'Хоёр дахь уулзвар',
    task: 'Эхний уулзвараар шулуун гараад, хоёр дахь уулзвараас зүүн тийш эргэ. Дохиогоо (Q) хоёр дахь уулзварын өмнө асаа.',
    law: {
      clause: null,
      text: 'Дохиог үйлдэл хийхээс өмнө, бусдыг төөрөгдүүлэхгүй байхаар өгнө. Эргэх уулзвартаа ойртсон үедээ асаана.',
    },
    tiles: [
      ...column([0, 1, 3, 4, 6, 7]),
      { kind: 'cross', at: [0, 2], control: 'none' },
      { kind: 'cross', at: [0, 5], control: 'none' },
      { kind: 'road', at: [-1, 2], axis: 'ew' },
      { kind: 'road', at: [1, 2], axis: 'ew' },
      { kind: 'road', at: [-1, 5], axis: 'ew' },
      { kind: 'road', at: [-2, 5], axis: 'ew' },
      { kind: 'road', at: [1, 5], axis: 'ew' },
    ],
    player: { at: [0, 0], dir: 'n', turns: ['straight', 'left'] },
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '9.5',
    position: 5,
    title: 'Эгнээ солихдоо зам тавих',
    task: 'Зүүн эгнээнд машин ардаас гүйцэж ирнэ. Түүнийг өнгөрсний дараа зүүн дохио (Q) асааж зүүн эгнээ рүү шилж.',
    law: {
      clause: null,
      text: 'Эгнээ солихдоо тухайн эгнээгээр явж буй тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 60, lane: 1 } },
    traffic: [
      {
        id: 'passer',
        kind: 'car',
        route: { at: [0, 0], dir: 'n', lane: 1 },
        speedKmh: 60,
        delayS: 2,
      },
    ],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
];
