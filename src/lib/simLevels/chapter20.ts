// Бүлэг 20 — Механикжсан тээврийн хэрэгслийг чирэх: араасаа эвдэрсэн машин чирч явах.
import { leader, REASON } from './common';
import { column, plus } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 20, limitKmh: 50, towing: true } as const;

export const CHAPTER_20: SimLevel[] = [
  {
    ...BASE,
    id: '20.1',
    position: 1,
    title: 'Чирэхэд 50',
    task: 'Та эвдэрсэн машиныг олсоор чирч байна. Цагт 50 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Механикжсан тээврийн хэрэгслийг чирэхдээ цагт 50 км-ээс хэтрүүлэхгүй.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6]),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(50),
  },
  {
    ...BASE,
    id: '20.2',
    position: 2,
    title: 'Чирч эргэх',
    task: 'Чирж буй машин таны араас эргэнэ. Баруун дохио (E) эрт асааж, уулзвараас удаан баруун тийш эргэ.',
    law: {
      clause: null,
      text: 'Чирэх үед хоёр машин нэг урт тээврийн хэрэгсэл мэт хөдөлнө: дохиог эрт өгч, эргэлтийг удаан, өргөн хийнэ.',
    },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    id: '20.3',
    position: 3,
    title: 'Чирэхдээ зай',
    task: 'Урд удаан машин явж байна. Чирж байхад огцом зогсож болохгүй тул зайгаа ихээр барь.',
    law: {
      clause: null,
      text: 'Чирэх үед огцом тоормослоход чирэгдэж буй машин араас мөргөнө: урдах машинаас зайгаа нэмэгдүүлнэ.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7, 8]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [leader('car', 25)],
    rules: ['followDistance'],
    flaw: 'tailgate',
    flawReason: REASON.distance,
  },
  {
    ...BASE,
    id: '20.4',
    position: 4,
    title: 'Чирж уулзвар нэвтрэх',
    task: 'Чирч яваа тул уулзварыг нэвтрэхэд удаан. Тэнцүү замын уулзварт баруун талаас ирж буй машинд зам тавь.',
    law: {
      clause: null,
      text: 'Чирж яваа тээврийн хэрэгсэлд уулзварт давуу эрх олгогдохгүй: уулзвар нэвтрэх ердийн журмыг баримтална.',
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
    flawReason: REASON.yieldCar,
  },
  {
    ...BASE,
    id: '20.5',
    position: 5,
    title: 'Чирж яваад зогсох',
    task: 'Ногоон хайрцагт зөөлөн зогсоод осол ослын дохио (H) асаа.',
    law: {
      clause: null,
      text: 'Чирэгдэж буй машин осол ослын дохиотой байна. Зогсохдоо замын баруун захад, бусдад харагдахаар зогсоно.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 130, hazard: true },
    rules: [],
    flaw: 'noHazard',
    flawReason: 'Зогсоод осол ослын дохио асаасангүй.',
  },
];
