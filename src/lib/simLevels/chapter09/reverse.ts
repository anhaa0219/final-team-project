// Бүлэг 9 — ухрах: уулзвар, гарц, буудал, гарам, гүүр, хонгил, тойруу дээр ухрахгүй.
import { REASON } from '../common';
import { bendRight, column, plus, railAcross, signAt, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 9, limitKmh: 60, flaw: 'badReverse', flawReason: REASON.reverse } as const;
const ROWS = [0, 1, 2, 3, 4, 5];
const NO_REVERSE =
  'Уулзвар, явган хүний гарц, төмөр замын гарам, гүүр, гүүрэн гарц ба түүний доор, хонгил, хараа хязгаарлагдмал газар, буцаж эргэхийг хориглосон газар ухрахыг хориглоно.';

export const REVERSE: SimLevel[] = [
  {
    ...BASE,
    id: '9.20',
    position: 20,
    title: 'Уулзвар дээр ухрахгүй',
    task: 'Зүүн гар талын гудам руу эргэх байсан ч уулзварыг өнгөрчихлөө. Уулзвар дээр ухарч болохгүй: шулуун цааш яваад дараагийн боломжоор эргэж ирнэ.',
    law: { clause: null, text: NO_REVERSE },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n' },
    noReverseM: [[88, 114]],
    rules: [],
    questions: ['9.71'],
  },
  {
    ...BASE,
    id: '9.21',
    position: 21,
    title: 'Гарц хүртэл л ухарна',
    task: 'Нэг чигийн замд гарцын цаадах ногоон хайрцгийг өнгөрчихлөө. Зогсоод R дарж ухар, ногоон хайрцагт зогс. Гарц хүртэл ухарч болно, гарц дээр болохгүй.',
    law: {
      clause: null,
      text: 'Явган хүний гарц дээр ухрахыг хориглоно. Гарц хүртэл бусдад саад учруулахгүйгээр, аюулгүй байдлыг хангаж ухарч болно.',
    },
    tiles: withRows(column(ROWS, { oneWay: 'n' }), [1], { crosswalk: true }),
    player: { at: [0, 0], dir: 'n' },
    noReverseM: [[56, 68]],
    reverse: { atM: 85, toM: 76 },
    goal: { atM: 80, withinM: 7 },
    rules: [],
    questions: ['9.74'],
  },
  {
    ...BASE,
    id: '9.22',
    position: 22,
    title: 'Буудлын хэсэгт ухрахгүй',
    task: 'Найзаа суулгах байсан ч автобусны буудлыг өнгөрчихлөө. Буудлын хэсэгт ухарч болохгүй: цааш яваад буудлаас хол, зөвшөөрөгдсөн газар зогсоно.',
    law: {
      clause: null,
      text: 'Чиглэлийн тээврийн буудлын хэсэгт буцаж эргэхийг хориглодог тул ухрахыг ч хориглоно.',
    },
    tiles: signAt(
      withRows(column(ROWS), [2], { busStop: true }),
      [0, 2],
      [{ type: 'busStop', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    noReverseM: [[70, 130]],
    rules: [],
    questions: ['9.76'],
  },
  {
    ...BASE,
    id: '9.23',
    position: 23,
    title: 'Гарам дээр ухрахгүй',
    task: 'Төмөр замын гарамыг гарсны дараа эргэх газраа өнгөрснөө мэдлээ. Гарам дээр ухарч болохгүй: цааш яв.',
    law: { clause: null, text: 'Төмөр замын гарам дээр ухрахыг хориглоно.' },
    tiles: signAt(railAcross(ROWS, 2), [0, 1], [{ type: 'railNoBarrier', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    noReverseM: [[88, 114]],
    rules: [],
    questions: ['9.78'],
  },
  {
    ...BASE,
    id: '9.24',
    position: 24,
    title: 'Гүүр, хонгилд ухрахгүй',
    task: 'Гүүрэн дээр болон хонгил дотор ухарч болохгүй: гүүрийг гаталж, хонгилоор гараад цааш яв.',
    law: {
      clause: null,
      text: 'Гүүр, гүүрэн гарц, түүний доор болон хонгилд ухрахыг хориглоно.',
    },
    tiles: column(ROWS).map((tile) =>
      tile.at[1] === 1
        ? { ...tile, feature: 'bridge' as const }
        : tile.at[1] === 3
          ? { ...tile, feature: 'tunnel' as const }
          : tile,
    ),
    player: { at: [0, 0], dir: 'n' },
    noReverseM: [
      [40, 80],
      [120, 160],
    ],
    rules: [],
    questions: ['9.79'],
  },
  {
    ...BASE,
    id: '9.25',
    position: 25,
    title: 'Тойруу дээр ухрахгүй',
    task: 'Тойруу замын цаана юу ирж байгааг харахгүй. Тойруу дээр ухарч болохгүй: баруун тийш эргэлтийг дагаад цааш яв.',
    law: {
      clause: null,
      text: 'Хараа хязгаарлагдмал тойруу хэсэгт ухрахыг хориглоно: араас ирж буй жолооч таныг цагт нь харахгүй.',
    },
    tiles: bendRight(3),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    noReverseM: [[112, 150]],
    rules: [],
    questions: ['9.80'],
  },
];
