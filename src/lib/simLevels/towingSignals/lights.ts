// Ослын дохио ба чиг заах дохио: ослын дохиог хаана заавал асаах, хүүхдийн автобусны ослын дохио,
// буруу дохио өгөхгүй, үйлдлээ хийсний дараа дохиогоо унтраах.
import { comes } from '../actors';
import { REASON } from '../common';
import { column, plus, signAt } from '../tiles';
import type { SimLevel } from '../types';
import { FALSE_SIGNAL_REASON, SLOW_PAST_REASON } from './reasons';

const BASE = { chapter: 8, limitKmh: 60 } as const;
const HAZARD_LAW = {
  clause: null,
  text: 'Ослын дохионы гэрлийг зогсохыг хориглосон газарт зайлшгүй зогссон, осол гарсан, гэрэл нь гэмтсэн үед заавал асаана. Зогсохыг хориглоогүй, гэрэлтүүлэгтэй газарт зогссон бол заавал биш.',
};
const SIGNAL_LAW = {
  clause: null,
  text: 'Чиг заах дохио нь зөвхөн хийх гэж буй үйлдлийг заана: чигээрээ явахдаа дохио өгөхгүй, эргэлт, эгнээ солилт дуусмагц дохиог нэн даруй унтраана — эс тэгвээс бусдыг төөрөгдүүлнэ.',
};

export const LIGHT_LEVELS: SimLevel[] = [
  {
    ...BASE,
    id: '8.14',
    position: 14,
    title: 'Хориотой газар зайлшгүй зогсвол',
    task: 'Хөдөлгүүр гацаж, "Зогсохыг хориглоно" бүсэд зайлшгүй зогсох боллоо. Ногоон хайрцагт зогсоод осол ослын дохио (H) асаа: зогсохыг хориглоогүй газар бол заавал биш байсан ч энд заавал асаана.',
    law: HAZARD_LAW,
    tiles: signAt(column([0, 1, 2, 3, 4, 5]), [0, 0], [{ type: 'noStopping', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    goal: { atM: 130, hazard: true },
    rules: [],
    flaw: 'noHazard',
    flawReason: 'Зогсоод осол ослын дохио асаасангүй.',
    questions: ['8.3'],
  },
  {
    ...BASE,
    id: '8.15',
    position: 15,
    title: 'Гэрэлтүүлэгтэй гудамжинд зогсох',
    task: 'Шөнө, гудамжны гэрэлтүүлэгтэй хот. Машины оврын гэрэл гэмтэлтэй тул зогсох хэрэгтэй: "Зогсохыг хориглоно" бүсэд (улаан) бүү зогс, уулзварын цаана ногоон хайрцагт зогс. Гэрэлтэй, зогсохыг хориглоогүй газар ослын дохио заавал биш.',
    law: HAZARD_LAW,
    tiles: signAt(
      plus(2, { control: 'none' }, { arm: 3 }),
      [0, 0],
      [{ type: 'noStopping', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    night: true,
    goal: { atM: 125, withinM: 7, bannedM: [[14, 92]] },
    rules: ['headlights'],
    flaw: 'badStop',
    flawReason: 'Зогсохыг хориглосон газар зогслоо.',
    questions: ['8.7'],
  },
  {
    ...BASE,
    id: '8.16',
    position: 16,
    title: 'Хүүхдийн автобус ослын дохиотой',
    task: 'Баруун эгнээнд хүүхэд тээврийн автобус ослын дохиотой зогсож байна: хүүхэд буулгаж, суулгаж байна гэсэн үг. Зүүн эгнээгээр хажуугаар нь өнгөрөхдөө цагт 20 км хүртэл хурдаа хасаж, онцгой болгоомжтой яв.',
    law: {
      clause: null,
      text: 'Хүүхэд тээврийн автобус хүүхэд буулгах, суулгах үедээ ослын дохионы гэрлээ асаана. Түүний хажуугаар өнгөрөхдөө хүүхэд гэнэт гарч болзошгүй тул хурдаа хасч, шаардлагатай бол зогсоно.',
    },
    tiles: column([0, 1, 2, 3, 4, 5, 6], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1 },
    traffic: [
      {
        id: 'schoolBus',
        kind: 'bus',
        route: { at: [0, 3], dir: 'n', lane: 0 },
        speedKmh: 0,
        hazard: true,
        slowPastKmh: 20,
      },
    ],
    rules: ['slowPast'],
    flaw: 'noSlow',
    flawReason: SLOW_PAST_REASON,
    questions: ['8.8'],
  },
  {
    ...BASE,
    id: '8.17',
    position: 17,
    title: 'Чигээрээ явахад дохио өгөхгүй',
    task: 'Уулзварыг чигээрээ нэвтэр. Эргэхгүй бол чиг заах дохио (Q/E) бүү асаа: эсрэгээс зүүн тийш эргэх машин таныг эргэнэ гэж төөрөлдөнө.',
    law: SIGNAL_LAW,
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n' },
    traffic: [comes('ahead', 'oncoming', 25, { turns: ['left'] })],
    rules: ['signalMatch', 'yieldVehicle'],
    flaw: 'falseSignal',
    flawReason: FALSE_SIGNAL_REASON,
    questions: ['8.26'],
  },
  {
    ...BASE,
    id: '8.18',
    position: 18,
    title: 'Эгнээ сольсны дараа дохиог унтраа',
    task: 'Та зүүн эгнээнд байна. Баруун дохио (E) асааж баруун эгнээнд шилж, шилжиж дуусмагц дохиогоо (E) дахин дарж унтраа.',
    law: SIGNAL_LAW,
    tiles: column([0, 1, 2, 3, 4, 5, 6, 7], { lanes: 2 }),
    player: { at: [0, 0], dir: 'n', lane: 1, laneChange: { afterM: 40, lane: 0 } },
    rules: ['signal', 'signalOff'],
    flaw: 'leaveSignal',
    flawReason: REASON.signalOff,
    questions: ['8.37'],
  },
];
