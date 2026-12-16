// Тусгай машинууд: шар анивчих гэрэлтэй машинд давуу эрх байхгүй, дуут дохиотой цагдаа ба цуваанд
// зам тавих, түүнийг гүйцэхгүй, зогсож буй тусгай машины хажуугаар удаан өнгөрөх.
import { convoy } from '../actors';
import { oncoming, REASON } from '../common';
import { column, plus, signAt, tee } from '../tiles';
import type { SimLevel, Tile, TrafficDef } from '../types';
import { CONVOY_REASON, SLOW_PAST_REASON } from './reasons';

const BASE = { limitKmh: 60 } as const;
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** A works truck with its yellow beacon on: slow, and no priority over anyone. */
const beaconTruck = (route: TrafficDef['route'], speedKmh: number, extra = {}): TrafficDef => ({
  id: 'works',
  kind: 'truck',
  route,
  speedKmh,
  beacon: true,
  ...extra,
});

/** Column 0 with a parking strip at each kerb over `rows`. */
const withParking = (rows: number[]): Tile[] => column(rows, { side: 'parking' });

export const PRIORITY_LEVELS: SimLevel[] = [
  {
    ...BASE,
    chapter: 3,
    id: '3.7',
    position: 7,
    title: 'Цуваанд байр эзлэхгүй',
    task: 'Та туслах замаас гол зам руу баруун тийш (E) эргэнэ. Зүүн талаас цагдаагийн машин гурван машинтай цуваа дагуулж ирж байна: цувааны завсар орж болохгүй, бүгд өнгөрсний дараа эргэ.',
    law: {
      clause: null,
      text: 'Зохион байгуулалттай цувааны тээврийн хэрэгслүүдийн хооронд байр эзлэх, цувааг дундуур нь огтлохыг ямар ч нөхцөлд хориглоно: цуваа бүхэлдээ өнгөртөл хүлээнэ.',
    },
    tiles: tee(
      2,
      {
        control: 'main',
        mainAxis: 'ew',
        signs: [
          { type: 'giveWay', dir: 'n' },
          { type: 'mainRoad', dir: 'e' },
          { type: 'mainRoad', dir: 'w' },
        ],
      },
      'n',
      { arm: 5 },
    ),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    traffic: convoy('left', 5, 3).map((car) => ({ ...car, speedKmh: 40 })),
    rules: ['convoy', 'signal'],
    flaw: 'noYield',
    flawReason: CONVOY_REASON,
    questions: ['3.29'],
  },
  {
    ...BASE,
    chapter: 4,
    id: '4.7',
    position: 7,
    title: 'Шар гэрэлд давуу эрх байхгүй',
    task: 'Та гол замаар явна. Баруун талын туслах замаас шар анивчих гэрэлтэй ажлын машин гарах гэж байна: шар гэрэл давуу эрх өгөхгүй, түүнд зам тавих шаардлагагүй. Харин зүүн талаас дуут дохиотой түргэн тусламж ирвэл түүнд зам тавиад шулуун яв.',
    law: {
      clause: null,
      text: 'Шар (улбар шар) анивчих гэрэл зөвхөн анхааруулна, давуу эрх олгохгүй. Цэнхэр, улаан гэрэл ба тусгай дуут дохио ажиллуулсан машинд бүгд зам тавина.',
    },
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
    traffic: [
      beaconTruck({ at: [2, 2], dir: 'w' }, 30, { startAtPlayerM: 30 }),
      {
        id: 'ambulance',
        kind: 'car',
        route: { at: [-2, 2], dir: 'e' },
        speedKmh: 50,
        startAtPlayerM: 18,
        siren: true,
      },
    ],
    rules: ['yieldVehicle'],
    flaw: 'noYield',
    flawReason: REASON.yieldCar,
    questions: ['4.5'],
  },
  {
    ...BASE,
    chapter: 4,
    id: '4.8',
    position: 8,
    title: 'Цагдааг биш, ажлын машиныг гүйцэх',
    task: 'Урд дуут дохиотой цагдаагийн машин явна: түүнийг гүйцэж болохгүй, араас нь яв. Уулзварын цаана шар анивчих гэрэлтэй удаан ажлын машин явна: түүнийг эсрэг эгнээгээр гүйцэж болно.',
    law: {
      clause: null,
      text: 'Тусгай дуут болон гэрлэн дохио ажиллуулсан тээврийн хэрэгслийг гүйцэж түрүүлэхийг хориглоно. Шар анивчих гэрэлтэй машин давуу эрхгүй тул түүнийг дүрмийн дагуу гүйцэж болно.',
    },
    tiles: [...plus(4, { control: 'none' }), ...column(range(7, 11))],
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'police',
        kind: 'car',
        route: { at: [0, 1], dir: 'n', turns: ['right'] },
        speedKmh: 40,
        siren: true,
      },
      beaconTruck({ at: [0, 6], dir: 'n' }, 15),
    ],
    passing: [
      { fromM: 10, toM: 190, allowed: false },
      { fromM: 230, toM: 420, allowed: true },
    ],
    rules: [],
    flaw: 'badOvertake',
    flawReason: REASON.pass,
    questions: ['4.8'],
  },
  {
    ...BASE,
    chapter: 4,
    id: '4.9',
    position: 9,
    title: 'Цагдаа зогсоохыг шаардвал',
    task: 'Ардаас цагдаагийн машин гэрэлт дохиотой ирж, чанга яригчаар зогсохыг шаардлаа. Баруун дохио (E) асааж замын захын зогсоолын эгнээнд гараад ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Тусгай гэрлэн дохиотой цагдаагийн машин араас ирэхэд заавал зогсохгүй, зам тавихад бэлэн явна. Харин дуут дохио эсвэл чанга яригчаар зогсохыг шаардвал замын захад аюулгүй зогсоно.',
    },
    tiles: withParking(range(-2, 6)),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 165, lane: -1 } },
    traffic: [
      {
        id: 'police',
        kind: 'car',
        route: { at: [0, -2], dir: 'n' },
        speedKmh: 50,
        stopAtM: 262,
        siren: true,
      },
    ],
    goal: { atM: 200, side: true },
    rules: ['signal'],
    flaw: 'noStop',
    flawReason: 'Заасан газар зогссонгүй.',
    questions: ['4.9'],
  },
  {
    ...BASE,
    chapter: 4,
    id: '4.10',
    position: 10,
    title: 'Зогсож буй цагдаагийн хажуугаар',
    task: 'Урд замын захад цагдаагийн машин анивчих гэрэлтэй зогсож, нэг машиныг зогсоожээ. Хажуугаар нь өнгөрөхдөө даруй зогсож чадахаар цагт 20 км хүртэл хурдаа хас.',
    law: {
      clause: null,
      text: 'Тусгай гэрлэн дохиотой зогсож буй машины дэргэд хүн, саад гэнэт гарч болзошгүй: шаардлагатай бол даруй зогсох боломжтой байхаар хурдаа хасна.',
    },
    tiles: withParking(range(0, 6)),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      {
        id: 'police',
        kind: 'car',
        route: { at: [0, 3], dir: 'n', lane: -1 },
        speedKmh: 0,
        siren: true,
        slowPastKmh: 20,
      },
      { id: 'stopped', kind: 'car', route: { at: [0, 4], dir: 'n', lane: -1 }, speedKmh: 0 },
    ],
    rules: ['slowPast'],
    flaw: 'noSlow',
    flawReason: SLOW_PAST_REASON,
    questions: ['4.10'],
  },
  {
    ...BASE,
    chapter: 5,
    id: '5.38',
    position: 38,
    title: 'Удаан машиныг гүйцэж болно',
    task: '"Гүйцэж түрүүлэхийг хориглоно" тэмдэг байгаа ч урд удаан явдаг ажлын машин явна: түүнийг гүйцэж болно. Өөдөөс машин ирж байвал хүлээгээд, эсрэг эгнээ чөлөөтэй үед гүйц.',
    law: {
      clause: null,
      text: '"Гүйцэж түрүүлэхийг хориглоно" тэмдгийн бүсэд удаан явдалт тээврийн хэрэгслийг (ард нь улаан хүрээтэй гурвалжин тэмдэгтэй) гүйцэж түрүүлж болно. Гүйцэхийн өмнө эсрэг эгнээ чөлөөтэй эсэхийг шалгана.',
    },
    tiles: signAt(column(range(0, 9)), [0, 0], [{ type: 'noOvertake', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [beaconTruck({ at: [0, 1], dir: 'n' }, 15), ...oncoming(9, 2, 4, 50)],
    passing: [{ fromM: 70, toM: 380, allowed: true }],
    rules: ['yieldOncoming'],
    flaw: 'noYield',
    flawReason: REASON.yieldOncoming,
    questions: ['5.32'],
  },
];
