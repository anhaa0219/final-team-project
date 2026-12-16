// Бүлэг 4 — Тусгай дуут болон гэрлэн дохио ажиллуулсан тээврийн хэрэгсэл: түүнд үргэлж зам тавих.
import { convoy } from './actors';
import { GREEN_WAVE, REASON } from './common';
import { column, plus } from './tiles';
import type { SimLevel, TrafficDef } from './types';

const BASE = { chapter: 4, limitKmh: 60 } as const;
const LAW = {
  clause: null,
  text: 'Цэнхэр, улаан анивчих гэрэл ба тусгай дуут дохио ажиллуулсан тээврийн хэрэгсэлд бусад бүх оролцогч зам тавина — ногоон гэрэл, гол зам ч хамаарахгүй.',
};

const siren = (id: string, route: TrafficDef['route'], startAtPlayerM: number): TrafficDef => ({
  id,
  kind: 'car',
  route,
  speedKmh: 50,
  startAtPlayerM,
  siren: true,
});

export const CHAPTER_4: SimLevel[] = [
  {
    ...BASE,
    id: '4.1',
    position: 1,
    title: 'Ногоон гэрэлд ч зам тавих',
    task: 'Танд ногоон гэрэл асаж байна, гэвч баруун талаас түргэн тусламж дуут дохиотой ирж байна. Түүнийг өнгөрөөгөөд шулуун яв.',
    law: LAW,
    tiles: plus(2, { control: 'light' }),
    player: { at: [0, 0], dir: 'n' },
    light: GREEN_WAVE,
    traffic: [siren('ambulance', { at: [2, 2], dir: 'w' }, 18)],
    rules: ['yieldVehicle', 'redLight'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '4.2',
    position: 2,
    title: 'Зүүн талаас гал команд',
    task: 'Тэнцүү замын уулзвар. Зүүн талаас гал унтраах машин дуут дохиотой ирж байна: баруун гарын дүрэм энд үйлчлэхгүй, зам тавь.',
    law: LAW,
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [siren('fire', { at: [-2, 2], dir: 'e' }, 18)],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '4.3',
    position: 3,
    title: 'Эсрэгээс эргэж буй цагдаа',
    task: 'Эсрэгээс цагдаагийн машин дуут дохиотой ирж, таны өмнүүр зүүн тийш эргэх гэж байна. Шулуун явах ээлж тань байсан ч зам тавь.',
    law: LAW,
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [siren('police', { at: [0, 4], dir: 's', turns: ['left'] }, 22)],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '4.4',
    position: 4,
    title: 'Гол замд ч гэсэн',
    task: 'Та гол замаар явж байна. Туслах замаас түргэн тусламж дуут дохиотой гарч ирнэ: гол замтай байсан ч түүнд зам тавь.',
    law: LAW,
    tiles: plus(2, {
      control: 'main',
      mainAxis: 'ns',
      signs: [
        { type: 'mainRoad', dir: 'n' },
        { type: 'giveWay', dir: 'e' },
        { type: 'giveWay', dir: 'w' },
      ],
    }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [siren('ambulance', { at: [2, 2], dir: 'w' }, 18)],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '4.5',
    position: 5,
    title: 'Ардаас түргэн тусламж',
    task: 'Та зүүн эгнээнд явж байна. Ардаас түргэн тусламж дуут дохиотой ирж байна: баруун дохио (E) асааж баруун эгнээнд шилжиж, түүнд зам чөлөөл.',
    law: LAW,
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 15, lane: 0 } },
    traffic: [
      {
        id: 'ambulance',
        kind: 'car',
        route: { at: [0, 0], dir: 'n', lane: 1 },
        speedKmh: 70,
        delayS: 5,
        siren: true,
      },
    ],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '4.6',
    position: 6,
    title: 'Цуваа бүхэлдээ өнгөрөх хүртэл',
    task: 'Зүүн талаас дуут дохиотой цагдаагийн машин, араас нь хоёр машинтай цуваа ирж байна. Цагдаагийн машин төдийгүй цуваа бүхэлдээ өнгөрөх хүртэл хүлээгээд шулуун яв.',
    law: {
      clause: null,
      text: 'Тусгай дохиотой машин ба түүний дагалдан явуулж буй цуваанд бүхэлд нь зам тавина: цувааны дундуур огтлон гарах, цуваанд байр эзлэхийг хориглоно.',
    },
    tiles: plus(2, { control: 'none' }, { arm: 4 }),
    player: { at: [0, 0], dir: 'n' },
    traffic: convoy('left', 5),
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['4.7'],
  },
];
