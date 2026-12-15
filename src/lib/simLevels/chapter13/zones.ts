// Бүлэг 13 — улаан бүс: тэнд зогсохыг хориглоно, ногоон хайрцагт зогсоно.
import { column, plus, signAt, withRows } from '../tiles';
import type { SimLevel } from '../types';

const BASE = { chapter: 13, limitKmh: 60, flaw: 'badStop' } as const;
const BANNED = 'Зогсохыг хориглосон газар зогслоо.';

export const ZONES: SimLevel[] = [
  {
    ...BASE,
    rules: [],
    id: '13.7',
    position: 7,
    title: 'Уулзвараас 20 м',
    task: 'Уулзварыг шулуун нэвтэрч найзаа буулга. Уулзварын дараах 20 м (улаан) зогсохыг хориглоно. "Удаан зогсохыг хориглоно" тэмдгийн ард түр зогсож болно: ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Уулзвар ба огтлолцох зорчих хэсгийн захаас 20 м-ээс ойр зайд зогсохыг хориглоно. "Удаан зогсохыг хориглоно" тэмдэг түр зогсолтыг хориглохгүй.',
    },
    tiles: signAt(
      plus(2, { control: 'none' }, { arm: 3 }),
      [0, 3],
      [{ type: 'noParking', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 150, withinM: 7, bannedM: [[104, 124]] },
    flawReason: BANNED,
    questions: ['13.39', '5.40'],
  },
  {
    ...BASE,
    rules: [],
    id: '13.8',
    position: 8,
    title: 'Тэмдгийг бүү халхал',
    task: 'Тэмдгийн өмнөх улаан хэсэгт зогсвол араас ирэх жолооч нар тэмдгийг харахгүй. Тэмдгийг өнгөрөөд ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Бусад жолоочид замын тэмдэг, гэрлэн дохиог харагдахгүй болгох газар түр ба удаан зогсохыг хориглоно.',
    },
    tiles: signAt(column([0, 1, 2, 3, 4]), [0, 2], [{ type: 'pedWarnPlain', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 130, withinM: 7, bannedM: [[60, 82]] },
    flawReason: BANNED,
    questions: ['13.68'],
  },
  {
    ...BASE,
    rules: [],
    id: '13.9',
    position: 9,
    title: 'Сургуулийн өмнө түр зогсох',
    task: 'Сургууль орчмын бүс (20). Хүүхдээ буулгахаар ногоон хайрцагт түр зогс: энд түр зогсохыг хориглоогүй.',
    law: {
      clause: null,
      text: 'Сургууль орчмын бүсэд тэмдэгт заасан цагт зорчих хэсэг дээр удаан зогсохыг хориглоно, хүн буулгах, суулгахаар түр зогсож болно.',
    },
    tiles: signAt(
      withRows(column([0, 1, 2, 3, 4]), [1, 2, 3, 4], { limitKmh: 20 }),
      [0, 1],
      [
        { type: 'schoolZone', dir: 'n' },
        { type: 'children', dir: 'n' },
        { type: 'speed20', dir: 'n' },
      ],
    ),
    player: { at: [0, 0], dir: 'n' },
    limitKmh: 60,
    goal: { atM: 120, withinM: 7 },
    flaw: 'noStop',
    flawReason: 'Заасан газар зогссонгүй.',
    questions: ['13.55', '13.57'],
  },
  {
    ...BASE,
    rules: [],
    id: '13.10',
    position: 10,
    title: 'Гүүр, хонгилд зогсохгүй',
    task: 'Найзаа буулгана. Гүүрэн дээр болон хонгил дотор зогсож болохгүй: хонгилоос гараад ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Гүүр, гүүрэн гарц, түүний доор болон хонгил дотор түр ба удаан зогсохыг хориглоно.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]).map((tile) =>
      tile.at[1] === 1
        ? { ...tile, feature: 'bridge' as const }
        : tile.at[1] === 3
          ? { ...tile, feature: 'tunnel' as const }
          : tile,
    ),
    player: { at: [0, 0], dir: 'n' },
    goal: {
      atM: 190,
      withinM: 7,
      bannedM: [
        [40, 80],
        [120, 160],
      ],
    },
    flawReason: BANNED,
    questions: ['13.65', '13.67'],
  },
];
