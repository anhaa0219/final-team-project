// Бүлэг 13 — Түр ба удаан зогсох: хаана, хэрхэн зогсох вэ. Ногоон хайрцагт бүрэн зогсоно.
import { column, plus, signAt, tee, withRows } from './tiles';
import type { SimLevel } from './types';

const BASE = { chapter: 13, limitKmh: 60, rules: [], flaw: 'noStop' } as const;
const MISSED = 'Заасан газар зогссонгүй.';

export const CHAPTER_13: SimLevel[] = [
  {
    ...BASE,
    rules: [],
    id: '13.1',
    position: 1,
    title: 'Зорчигч буулгах',
    task: 'Найзаа буулгана. Замын баруун захад, ногоон хайрцагт бүрэн зогс.',
    law: {
      clause: null,
      text: 'Түр зогсохдоо зорчих хэсгийн баруун захад, бусдад саад болохгүйгээр зогсоно.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 130 },
    flawReason: MISSED,
  },
  {
    ...BASE,
    rules: [],
    id: '13.2',
    position: 2,
    title: 'Гарцаас 5 м-ээс хол',
    task: 'Гарцын өмнө зогсох хэрэгтэй боллоо. Гарцаас 5 м-ээс хол, ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Явган хүний гарц дээр болон түүнээс 5 м хүртэл зайд зогсохыг хориглоно: зогссон машин гарцаар гарах хүнийг халхална.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4]), [3], { crosswalk: true }),
      [0, 2],
      [{ type: 'pedWarn', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 110, withinM: 4 },
    flawReason: MISSED,
  },
  {
    ...BASE,
    id: '13.3',
    position: 3,
    title: 'Уулзварын цаана',
    task: 'Уулзвар дээр зогсож болохгүй. Баруун дохио (E) асааж баруун тийш эргээд, эргэсэн замдаа ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Уулзвар дээр болон зорчих хэсгийн огтлолцлоос 5 м хүртэл зайд зогсохыг хориглоно.',
    },
    tiles: plus(2, { control: 'none' }, { arm: 3 }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    goal: { atM: 150 },
    rules: ['signal'],
    flawReason: MISSED,
  },
  {
    ...BASE,
    id: '13.4',
    position: 4,
    title: 'Шөнө зогсох',
    task: 'Шөнө байна: ойрын гэрэл (L) асаагаад яв. Ногоон хайрцагт зогсоод осол ослын дохио (H) асаа.',
    law: {
      clause: null,
      text: 'Харанхуйд зорчих хэсэгт зогссон тээврийн хэрэгсэл бусдад харагдах ёстой: гэрэл, осол ослын дохиогоо асаана.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    night: true,
    goal: { atM: 130, hazard: true },
    rules: ['headlights'],
    flaw: 'noHazard',
    flawReason: 'Зогсоод осол ослын дохио асаасангүй.',
  },
  {
    ...BASE,
    rules: [],
    id: '13.5',
    position: 5,
    title: 'Гарцыг бүү хаа',
    task: 'Баруун талд хашааны гарц байна — түүний өмнө зогсож болохгүй. Гарцыг өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Хашаа, барилгын гарц, тээврийн хэрэгслийн орц гарцыг хааж зогсохыг хориглоно.',
    },
    tiles: tee(2, { control: 'none' }, 'w', { arm: 4 }),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 160 },
    flawReason: MISSED,
  },
];
