// Бүлэг 13 — зогсож болох газар: зогсоолын тэмдэгтэй явган замын зах, тэлэгдсэн хэсэг, хорооллын
// зогсоол, гурван замын уулзварын туслах замын эсрэг тал.
import { REASON } from '../common';
import { column, signAt, tee, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 13, limitKmh: 60 } as const;
const ROWS = [0, 1, 2, 3, 4, 5];
const YARD = { limitKmh: 20, living: true } as const;

export const STOP_PLACES: SimLevel[] = [
  {
    ...BASE,
    id: '13.24',
    position: 24,
    title: 'Явган замын захын зогсоол',
    task: '"Зогсоол" тэмдгийн доор явган хүний замын зах дээр зогсохыг заасан хавтан бий: суудлын машин тэнд зогсож болно. Баруун дохио (E) асааж зогсоолын зурваст ороод ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: '"Зогсоол" тэмдэг ба нэмэлт хавтангаар зөвшөөрсөн бол суудлын машин явган хүний замын зорчих хэсэгтэй хиллэсэн захад зогсож болно.',
    },
    tiles: signAt(
      withRows(column(ROWS), [2, 3], { side: 'parking' }),
      [0, 2],
      [{ type: 'parking', dir: 'n', below: 'plateKerb' }],
    ),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 92, lane: -1 } },
    goal: { atM: 135, side: true },
    rules: ['signal'],
    flaw: 'wrongLane',
    flawReason: REASON.onCarriageway,
    questions: ['13.1'],
  },
  {
    ...BASE,
    id: '13.25',
    position: 25,
    title: 'Ташуу зөвхөн тэлэгдсэн хэсэгт',
    task: 'Машинаа ташуу байрлуулж зогсооно. Зорчих хэсэг дээр бусад машины хооронд ташуу зогсож болохгүй: баруун дохио (E) асааж замын тэлэгдсэн хэсэгт ороод ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Тээврийн хэрэгслийг ташуу байрлуулж зогсоохыг зөвхөн замын тэлэгдсэн хэсэг, хөвөөнд зорчих хэсэг рүү гаргахгүйгээр зөвшөөрнө. Зорчих хэсэг дээр ташуу зогсоохыг хориглоно.',
    },
    tiles: signAt(
      withRows(column(ROWS), [3, 4, 5], { side: 'parking' }),
      [0, 3],
      [{ type: 'parking', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 130, lane: -1 } },
    traffic: [
      { id: 'parked', kind: 'car', route: { at: [0, 5], dir: 'n', lane: -1 }, speedKmh: 0 },
    ],
    goal: { atM: 172, side: true },
    rules: ['signal'],
    flaw: 'wrongLane',
    flawReason: REASON.onCarriageway,
    questions: ['13.18', '13.20'],
  },
  {
    ...BASE,
    id: '13.26',
    position: 26,
    title: 'Хорооллын зогсоол',
    task: 'Хороолол дотор 20 км/ц-аас бүү хэтрүүл. Хороололд зориулалтын зогсоолд л зогсоно: баруун дохио (E) асааж "Зогсоол" тэмдгийн ард зогсоолын зурваст ороод ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: '"Орон сууцны хороолол" бүсэд суудлын машиныг зогсоолын зориулалтын газарт зогсоож болно. Зориулалтын бус газар, зорчих хэсэг дээр удаан зогсохыг хориглоно.',
    },
    tiles: signAt(
      withRows(column(ROWS, YARD), [2, 3], { side: 'parking' }),
      [0, 2],
      [{ type: 'parking', dir: 'n' }],
    ),
    limitKmh: 20,
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 92, lane: -1 } },
    goal: { atM: 135, side: true },
    rules: ['signal'],
    flaw: 'wrongLane',
    flawReason: REASON.onCarriageway,
    questions: ['13.72'],
  },
  {
    ...BASE,
    id: '13.27',
    position: 27,
    title: 'Гурван замын уулзварын эсрэг тал',
    task: 'Зүүн талаас туслах зам нийлж байна. Баруун талд хөдөлгөөн огтлолцохгүй тул түр зогсож болно: уулзвар дээрх ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Уулзвар дээр зогсохыг хориглоно. Харин гурван замын уулзварт туслах зам нийлсний эсрэг талд, хөдөлгөөн огтлолцохгүй хэсэгт түр ба удаан зогсож болно.',
    },
    tiles: tee(2, { control: 'none' }, 'e', { arm: 3 }),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 101, withinM: 3 },
    rules: [],
    flaw: 'noStop',
    flawReason: 'Заасан газар зогссонгүй.',
    questions: ['13.73'],
  },
];
