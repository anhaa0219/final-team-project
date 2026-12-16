// Бүлэг 13 — дүрэм хориглосон газар: тэмдэг, зогссон машины хажуу, дугуйн гарц, сургууль, гүүрэн
// доор, нарийн зам. Улаан хэсэгт бүү зогс, ногоон хайрцагт зогс.
import { column, signAt, withRows } from '../tiles';
import type { SimLevel, TrafficDef } from '../types';

const BASE = { chapter: 13, limitKmh: 60, flaw: 'badStop' } as const;
const BANNED = 'Зогсохыг хориглосон газар зогслоо.';
const ROWS = [0, 1, 2, 3, 4, 5, 6];

/** A vehicle standing still at `row` (its middle at the start of that tile). */
function parked(id: string, kind: TrafficDef['kind'], row: number, lane = 0): TrafficDef {
  return { id, kind, route: { at: [0, row], dir: 'n', lane }, speedKmh: 0 };
}

/** A road-works barrier closing the southbound lane at the north edge of `row`. */
function works(id: string, row: number): TrafficDef {
  return { id, kind: 'works', route: { at: [0, row], dir: 's' }, speedKmh: 0 };
}

export const STOP_BANS: SimLevel[] = [
  {
    ...BASE,
    id: '13.18',
    position: 18,
    title: '"Зогсохыг хориглоно" — хоёр талд',
    task: 'Баруун талд "Зогсохыг хориглоно" тэмдэг байна: улаан хэсэгт бүү зогс. Хоёр чигийн замын зүүн талд ч зогсож болохгүй. Тэмдгийн үйлчлэл дууссаны дараа баруун захын ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: '"Зогсохыг хориглоно" тэмдэг замын баруун талд түр ба удаан зогсохыг хориглоно. Хоёр чигийн хөдөлгөөнтэй замын зүүн талд зогсохыг дүрэм өөрөө хориглодог тул тэнд ч зогсохгүй.',
    },
    tiles: column(ROWS, { lanes: 2 }),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 200, withinM: 7, bannedM: [[40, 160]] },
    rules: [],
    flawReason: BANNED,
    questions: ['13.8'],
  },
  {
    ...BASE,
    id: '13.19',
    position: 19,
    title: 'Зогссон машинтай зэрэгцэж зогсохгүй',
    task: 'Баруун захад машинууд зогсчээ. Тэдний хажууд (улаан) хоёр дахь эгнээ болж зогсож болохгүй. Тэднийг өнгөрөөд баруун дохио (E) асааж баруун эгнээнд шилж, захын ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Тээврийн хэрэгслийг зорчих хэсгийн захын дагуу зөвхөн нэг эгнээгээр зогсооно. Зогссон машинуудтай зэрэгцэж хоёр эгнээгээр зогсохыг хориглоно — хүн буулгахад ч.',
    },
    tiles: column(ROWS, { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 150, lane: 0 } },
    traffic: [parked('parked1', 'car', 2), parked('parked2', 'truck', 3)],
    goal: { atM: 198, withinM: 7, bannedM: [[70, 130]], unmarked: true },
    rules: ['signal'],
    flawReason: BANNED,
    questions: ['13.15', '13.16'],
  },
  {
    ...BASE,
    id: '13.20',
    position: 20,
    title: 'Дугуйн замын гарцаас 5 м',
    task: 'Урд дугуйн замын гарц (улаан зурвас) байна. Гарц дээр болон түүнээс өмнөх 5 м-т (улаан) зогсохгүй. Гарцаас 5 м-ээс хол, ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Дугуйн замын гарц дээр болон түүнээс өмнө 5 м-ээс ойр зайд түр ба удаан зогсохыг хориглоно. Гарцаас 5 м ба түүнээс хол, эсвэл гарцын дараа зогсож болно.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5]), [3], { bikeCrossing: true }),
      [0, 2],
      [{ type: 'cyclists', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 127, withinM: 4, bannedM: [[133, 142]], unmarked: true },
    rules: [],
    flawReason: BANNED,
    questions: ['13.44'],
  },
  {
    ...BASE,
    id: '13.21',
    position: 21,
    title: 'Сургуулийн бүсэд удаан зогсохгүй',
    task: 'Машинаа орхиж дэлгүүр орно (удаан зогсолт). Сургууль орчмын бүсэд ажлын өдөр 7.30-19.00 цагт зорчих хэсэг дээр удаан зогсохыг хориглоно: бүсийг (улаан) өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Сургууль орчмын бүсэд тэмдэгт заасан хугацаанд (ажлын өдөр 7.30-19.00) зорчих хэсэг дээр удаан зогсохыг хориглоно. Хүн буулгах, суулгах түр зогсолтыг хориглохгүй.',
    },
    tiles: signAt(
      signAt(column(ROWS), [0, 1], [{ type: 'children', dir: 'n', below: 'schoolZone' }]),
      [0, 4],
      [{ type: 'endSchoolZone', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 205, withinM: 7, bannedM: [[48, 162]], parkingOnly: true, unmarked: true },
    rules: [],
    flawReason: BANNED,
    questions: ['13.56'],
  },
  {
    ...BASE,
    id: '13.22',
    position: 22,
    title: 'Гүүрэн доор зогсохгүй',
    task: 'Найзаа буулгана. Гүүрэн доор зорчих хэсгийг чөлөөлж хөвөөнд гарсан ч зогсож болохгүй. Гүүрийг өнгөрөөд баруун дохио (E) асааж хөвөөнд гар, ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Гүүр, гүүрэн гарц, түүний доор болон хонгилд түр ба удаан зогсохыг хориглоно — зорчих хэсгийг чөлөөлсөн ч.',
    },
    tiles: withRows(column([0, 1, 2, 3, 4, 5], { side: 'shoulder' }), [2], { overpass: true }),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 138, lane: -1 } },
    goal: { atM: 168, side: true, bannedM: [[88, 112]], unmarked: true },
    rules: ['shoulder', 'signal'],
    flawReason: BANNED,
    questions: ['13.66'],
  },
  {
    ...BASE,
    id: '13.23',
    position: 23,
    title: 'Нарийн зам дээр зогсохгүй',
    task: 'Замын засвар эсрэг эгнээг хаажээ: зорчих хэсэг 4 м болж нарийссан. Энд зогсвол хажуугаар 3 м-ээс бага зай үлдэж, бусад нь өнгөрч чадахгүй. Нарийн хэсгийг (улаан) өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Зогссон тээврийн хэрэгслийн хажуугаар бусдад 3 м-ээс бага зай үлдэх газар (жишээ нь 4 м өргөн зорчих хэсэг) түр ба удаан зогсохыг хориглоно.',
    },
    tiles: signAt(column(ROWS), [0, 1], [{ type: 'roadworks', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [works('works1', 2), works('works2', 3), works('works3', 4)],
    goal: { atM: 245, withinM: 7, bannedM: [[112, 205]], unmarked: true },
    rules: [],
    flawReason: BANNED,
    questions: ['13.71'],
  },
];
