// Бүлэг 13 — Түр ба удаан зогсох: хаана, хэрхэн зогсох вэ. Ногоон хайрцагт бүрэн зогсоно.
import { column, plus, signAt, tee, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 13, limitKmh: 60, rules: [], flaw: 'noStop' } as const;
const MISSED = 'Заасан газар зогссонгүй.';

export const CORE: SimLevel[] = [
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
    // "Удаан зогсохыг хориглоно": хүн буулгах түр зогсолтыг хориглохгүй.
    tiles: signAt(column([0, 1, 2, 3, 4, 5]), [0, 0], [{ type: 'noParking', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 130 },
    flawReason: MISSED,
    questions: ['13.3'],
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
    goal: { atM: 110, withinM: 4, bannedM: [[133, 142]] }, // the zebra and 5 m before it
    flawReason: MISSED,
    questions: ['13.41', '13.42', '13.43'],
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
    questions: ['13.31', '13.32', '13.34', '13.35', '13.75'],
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
    tiles: signAt(column([0, 1, 2, 3, 4, 5]), [0, 0], [{ type: 'noParking', dir: 'n' }]),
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
    questions: ['13.37', '13.38'],
  },
  {
    ...BASE,
    rules: [],
    id: '13.6',
    position: 6,
    title: '"Зогсохыг хориглоно" уулзвар хүртэл',
    task: '"Зогсохыг хориглоно" тэмдэг уулзвар хүртэл үйлчилнэ: тэр хэсэгт (улаан) бүү зогс. Уулзварыг шулуун нэвтэрч, 20 м-ээс цаашхи ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: '"Зогсохыг хориглоно" тэмдэг түр ба удаан зогсохыг хориглож, байрласан газраас хамгийн ойрын уулзвар хүртэл үйлчилнэ. Уулзвараас 20 м-ээс ойр зогсохыг хориглоно.',
    },
    tiles: signAt(
      plus(2, { control: 'none' }, { arm: 3 }),
      [0, 0],
      [{ type: 'noStopping', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 125, withinM: 7, bannedM: [[14, 92]] },
    flaw: 'badStop',
    flawReason: 'Зогсохыг хориглосон газар зогслоо.',
    questions: ['5.36', '13.36', '5.37', '5.39', '5.104'],
  },
];
