// Бүлэг 14 — Уулзвар нэвтрэх: эхний таван түвшин.
import { plus, tee } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 14, limitKmh: 60 } as const;

export const CORE: SimLevel[] = [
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
    questions: ['14.32', '14.33', '14.42'],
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
    questions: ['1.18', '5.43', '6.25'],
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
    questions: ['14.11'],
  },
  {
    ...BASE,
    id: '14.4',
    position: 4,
    title: 'Т уулзвар',
    task: 'Зам Т уулзвараар төгсөнө. Тэнцүү замын уулзвар: зүүн дохио (Q) асааж, баруун талаас ирж буй машиныг өнгөрөөгөөд зүүн тийш эргэ.',
    law: {
      clause: null,
      text: 'Т хэлбэрийн тэнцүү замын уулзварт ч баруун гарын дүрэм үйлчилнэ: баруун талаас ойртож буй тээврийн хэрэгсэлд зам тавина.',
    },
    tiles: tee(2, { control: 'none' }, 'n'),
    player: { at: [0, 0], dir: 'n', turns: ['left'] },
    traffic: [
      {
        id: 'right',
        kind: 'car',
        route: { at: [2, 2], dir: 'w' },
        speedKmh: 40,
        startAtPlayerM: 18,
      },
    ],
    rules: ['yieldVehicle', 'signal'],
    flaw: 'noYield',
    flawReason: 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
  },
  {
    ...BASE,
    id: '14.5',
    position: 5,
    title: 'Гол замаас зүүн эргэх',
    task: 'Та гол замаар явж байна. Зүүн тийш эргэхдээ (Q) гол замаар эсрэгээс ирж буй машинд зам тавь.',
    law: {
      clause: null,
      text: 'Гол замаар явж байгаа ч зүүн тийш эргэхдээ эсрэг чиглэлээс гол замаар шулуун явж буйд зам тавина.',
    },
    tiles: plus(2, {
      control: 'main',
      mainAxis: 'ns',
      signs: [
        { type: 'mainRoad', dir: 'n' },
        { type: 'mainRoad', dir: 's' },
        { type: 'giveWay', dir: 'e' },
        { type: 'giveWay', dir: 'w' },
      ],
    }),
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
    flawReason: 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
    questions: ['14.55', '14.52'],
  },
];
