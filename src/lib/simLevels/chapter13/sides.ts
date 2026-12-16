// Бүлэг 13 — хаана зогсох вэ: хөвөөн дээр, тусгай эгнээ, буудал, таксины зогсоол, нэг чигийн зам.
import { REASON } from '../common';
import { column, signAt, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 13, limitKmh: 60, flaw: 'badStop' } as const;
const BANNED = 'Зогсохыг хориглосон газар зогслоо.';
const ROWS = [0, 1, 2, 3, 4, 5];

export const SIDES: SimLevel[] = [
  {
    ...BASE,
    id: '13.11',
    position: 11,
    title: 'Хөвөөн дээр зогсох',
    task: 'Сургуулийн орчмын замд хөвөө бий. Найзаа буулгахдаа зорчих хэсгийг чөлөөл: баруун дохио (E) асааж захын үргэлжилсэн шугамыг давж, хөвөөн дээрх ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Хөвөөтэй замд тээврийн хэрэгслийг хөвөөн дээр зогсооно. Хөвөөнд зогсохын тулд захын үргэлжилсэн шугамыг давж болно.',
    },
    tiles: signAt(
      column(ROWS, { side: 'shoulder' }),
      [0, 1],
      [{ type: 'children', dir: 'n', below: 'schoolZone' }],
    ),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 138, lane: -1 } },
    goal: { atM: 168, side: true },
    rules: ['shoulder', 'signal'],
    flaw: 'wrongLane',
    flawReason: REASON.onCarriageway,
    questions: ['13.2', '13.5', '13.6', '6.7', '13.58'],
  },
  {
    ...BASE,
    id: '13.12',
    position: 12,
    title: 'Тусгай эгнээтэй замд зогсохгүй',
    task: 'Хамгийн баруун эгнээ нь автобусны тусгай эгнээ: энэ замд түр ч, удаан ч зогсохгүй, тусгай эгнээнд хүн ч буулгахгүй. Тусгай эгнээ дууссаны дараа баруун эгнээнд шилж, ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Хамгийн баруун эгнээ нь чиглэлийн тээврийн тусгай эгнээ бол тухайн замд түр ба удаан зогсохыг хориглоно.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4, 5, 6], { lanes: 2 }), [0, 1, 2, 3], { busLane: 'solid' }),
      [0, 0],
      [{ type: 'busLane', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 168, lane: 0 } },
    goal: { atM: 222, withinM: 7, bannedM: [[12, 158]] },
    rules: ['busLane', 'signal'],
    flawReason: BANNED,
    questions: ['13.51', '13.52'],
  },
  {
    ...BASE,
    id: '13.13',
    position: 13,
    title: 'Автобусны буудал дээр зогсохгүй',
    task: 'Буудлын шар зигзаг дээгүүр явж болно, гэхдээ буудал дээр болон түүний 15 м-т (улаан) зогсохгүй — өдөр хүн буулгах ч хориотой. Буудлыг өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Чиглэлийн тээврийн буудал дээр болон түүнээс 15 м-ийн зайд 06-22 цагийн хооронд бусад тээврийн хэрэгсэл зогсохыг хориглоно. Зигзаг тэмдэглэл дээгүүр явахыг хориглохгүй.',
    },
    tiles: signAt(
      withRows(column(ROWS), [2], { busStop: true }),
      [0, 2],
      [{ type: 'busStop', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 168, withinM: 7, bannedM: [[68, 136]] },
    rules: [],
    flawReason: BANNED,
    questions: ['13.45', '13.48', '6.20'],
  },
  {
    ...BASE,
    id: '13.14',
    position: 14,
    title: 'Таксины зогсоол',
    task: 'Таксины зогсоол дээр бусад машин өдөр хүн буулгах, удаан зогсохыг хориглоно. Зогсоолыг өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Таксины зогсоол дээр бусад тээврийн хэрэгсэл 06-22 цагийн хооронд түр зогсох, хэзээ ч удаан зогсохыг хориглоно.',
    },
    tiles: signAt(column(ROWS), [0, 2], [{ type: 'taxi', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 168, withinM: 7, bannedM: [[84, 122]] },
    rules: [],
    flawReason: BANNED,
    questions: ['13.49', '13.50'],
  },
  {
    ...BASE,
    id: '13.15',
    position: 15,
    title: 'Шөнө буудал дээр түр зогсох',
    task: 'Шөнийн 23 цаг. Энэ цагт буудал дээр хүн буулгах, суулгахаар түр зогсож болно: гэрлээ асааж явж, буудлын ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: '22-06 цагийн хооронд чиглэлийн тээврийн буудал дээр хүн буулгах, суулгахын тулд түр зогсож болно. Харанхуйд гэрэл асааж явна.',
    },
    night: true,
    tiles: signAt(
      withRows(column(ROWS), [2], { busStop: true }),
      [0, 2],
      [{ type: 'busStop', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 102, withinM: 8 },
    rules: ['headlights'],
    flaw: 'noLights',
    flawReason: 'Шөнө гэрэл асаалгүй явлаа.',
    questions: ['13.46'],
  },
  {
    ...BASE,
    id: '13.16',
    position: 16,
    title: 'Нэг чигийн замд удаан зогсох тал',
    task: 'Нэг чигийн замын баруун талын "Удаан зогсохыг хориглоно" тэмдэг хоёр талд үйлчилнэ. Зүүн дохио (Q) асааж зүүн эгнээнд шилж, зүүн талын "Зогсоол" тэмдгийн ард ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Нэг чигийн хөдөлгөөнтэй замын баруун талд байрлуулсан зогсолтын тэмдэг замын хоёр талд үйлчилнэ. Зүүн талд "Зогсоол" тэмдэг байвал тэнд удаан зогсож болно.',
    },
    tiles: signAt(
      signAt(column(ROWS, { oneWay: 'n' }), [0, 1], [{ type: 'noParking', dir: 'n' }]),
      [0, 3],
      [{ type: 'parking', dir: 'n', left: true }],
    ),
    player: { at: [0, 0], dir: 'n', laneChange: { afterM: 20, lane: 1 } },
    goal: { atM: 150, withinM: 7, bannedM: [[44, 118]] },
    rules: ['signal'],
    flawReason: BANNED,
    questions: ['13.14', '13.13'],
  },
  {
    ...BASE,
    id: '13.17',
    position: 17,
    title: 'Зогссон автобусны эсрэг харалдаа',
    task: 'Нэг чигийн замын зүүн талд автобус зогсчээ. Түүний эсрэг харалдаа зогсвол хооронд 3 м-ээс бага зай үлдэнэ: автобусыг өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Зогссон тээврийн хэрэгсэл ба үргэлжилсэн шугам, зорчих хэсгийн эсрэг талын захын хооронд 3 м-ээс бага зай үлдэх газар зогсохыг хориглоно.',
    },
    tiles: column(ROWS, { oneWay: 'n' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [{ id: 'bus', kind: 'bus', route: { at: [0, 2], dir: 'n', lane: 1 }, speedKmh: 0 }],
    goal: { atM: 168, withinM: 7, bannedM: [[84, 116]] },
    rules: [],
    flawReason: BANNED,
    questions: ['13.70'],
  },
];
