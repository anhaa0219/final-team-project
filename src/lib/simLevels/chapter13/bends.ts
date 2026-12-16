// Бүлэг 13 — аюултай тойруу дээр зогсохгүй: хараа 100 м хүрэхгүй газар хууль өөрөө хориглоно.
import { bendRight } from '../tiles';
import type { SimLevel } from '../types';

export const BENDS: SimLevel[] = [
  {
    chapter: 13,
    limitKmh: 60,
    id: '13.28',
    position: 28,
    title: 'Тойруу дээр зогсохгүй',
    task: 'Найзаа буулгана. Аюултай тойруу дээр зам 100 м-ээс цааш харагдахгүй тул түр ч, удаан ч зогсож болохгүй — тэмдэг байхгүй ч хориотой. Тойруугаас гараад ногоон хайрцагт зогс.',
    law: {
      clause: null,
      text: 'Замын харагдах зай аль нэг чигт 100 м-ээс бага газар (тойруу, өгсүүрийн орой) түр ба удаан зогсохыг хориглоно.',
    },
    tiles: bendRight(3),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    goal: { atM: 250, withinM: 7, bannedM: [[100, 180]], unmarked: true },
    rules: [],
    flaw: 'badStop',
    flawReason: 'Зогсохыг хориглосон газар зогслоо.',
    questions: ['13.79'],
  },
];
