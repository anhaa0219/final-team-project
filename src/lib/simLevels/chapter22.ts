// Бүлэг 22 — Эвдрэл, гэмтэл, техникийн зөрчил: эвдэрсэн үед аюулгүй зогсох, эвдэрсэн машиныг тойрох.
import { REASON } from './common';
import { column, signAt, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 22, limitKmh: 60 } as const;
const NO_HAZARD = 'Зогсоод осол ослын дохио асаасангүй.';

export const CHAPTER_22: SimLevel[] = [
  {
    ...BASE,
    id: '22.1',
    position: 1,
    title: 'Дугуй хагарлаа',
    task: 'Дугуй хагарсан мэдрэмж төрлөө! Огцом тоормослохгүй, замын баруун захад ногоон хайрцагт зогсоод осол ослын дохио (H) асаа.',
    law: {
      clause: null,
      text: 'Замд эвдэрч албадан зогсвол осол ослын дохио асааж, анхааруулах тэмдгийг суурин газарт 15 м, бусад газарт 30 м-ээс доошгүй зайд тавина.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 120, hazard: true },
    rules: [],
    flaw: 'noHazard',
    flawReason: NO_HAZARD,
  },
  {
    ...BASE,
    id: '22.2',
    position: 2,
    title: 'Эвдэрсэн машин урд',
    task: 'Баруун эгнээнд машин осол ослын дохиотой эвдэрч зогсчээ. Зүүн дохио (Q) асааж, зүүн эгнээгээр тойр.',
    law: {
      clause: null,
      text: 'Осол ослын дохиотой зогссон машинд ойртохдоо хурдаа бууруулж, эгнээ солихоос өмнө дохио өгнө.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 0, laneChange: { afterM: 20, lane: 1 } },
    traffic: [
      {
        id: 'broken',
        kind: 'car',
        route: { at: [0, 2], dir: 'n', lane: 0 },
        speedKmh: 20,
        stopAtM: 25,
        hazard: true,
      },
    ],
    rules: ['signal'],
    flaw: 'noSignal',
    flawReason: REASON.signal,
  },
  {
    ...BASE,
    limitKmh: 40,
    id: '22.3',
    position: 3,
    title: 'Тоормос сул байна',
    task: 'Тоормос сул болсон тул засвар хүртэл удаан яв: "40" тэмдгийн дараа цагт 40 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Ажлын тоормос гэмтэлтэй тээврийн хэрэгслээр явахыг хориглоно. Засварын газар хүртэл онцгой болгоомжтой, бага хурдтай явна.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5, 6], { limitKmh: 60 }), [2, 3, 4, 5, 6], { limitKmh: 40 }),
      [0, 2],
      [{ type: 'speed40', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(40),
  },
  {
    ...BASE,
    id: '22.4',
    position: 4,
    title: 'Шөнө эвдрэх',
    task: 'Шөнө байна: гэрлээ (L) асаа. Хөдөлгүүр халж байна — ногоон хайрцагт зогсоод осол ослын дохио (H) асаа.',
    law: {
      clause: null,
      text: 'Харанхуйд эвдэрч зогссон машиныг бусад жолооч хол харах ёстой: осол ослын дохио, байрлалын гэрлээ асаана.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    night: true,
    goal: { atM: 130, hazard: true },
    rules: ['headlights'],
    flaw: 'noHazard',
    flawReason: NO_HAZARD,
  },
  {
    ...BASE,
    id: '22.5',
    position: 5,
    title: 'Цаг алдалгүй зогсох',
    task: 'Хяналтын самбарт тосны даралтын улаан гэрэл асав! Цааш явбал хөдөлгүүр эвдэрнэ: ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Замд гарсан гэмтлийг засах боломжгүй бол засварын газар хүртэл болгоомжтой явна; хөдөлгөөнд аюултай бол тэр дороо зогсоно.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 100 },
    rules: [],
    flaw: 'noStop',
    flawReason: 'Заасан газар зогссонгүй.',
  },
];
