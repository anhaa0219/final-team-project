// Чирэх ба хурд: чирэхэд цагт 40 км, ослын дохиог зөвхөн чирүүлж буй машин асаана, түүний ослын
// дохио ажиллахгүй бол ард нь тэмдэг бэхэлнэ; шөнө гэрлийн тусах зайд багтаж зогсох хурдаар явна.
import { REASON } from '../common';
import { column, plus, signAt } from '../tiles';
import type { SimLevel } from '../types';
import { SIGHT_SPEED_REASON, TOW_HAZARD_REASON, TOW_TRIANGLE_REASON } from './reasons';

const TOWING = { limitKmh: 60, towing: true, capKmh: 40 } as const;
const TOW_SPEED_LAW =
  'Механикжсан тээврийн хэрэгсэл чирэх үед хурд цагт 40 км-ээс хэтрэхгүй — замын тэмдэг илүү хурд зөвшөөрсөн ч хамаагүй.';

export const TOWING_LEVELS: SimLevel[] = [
  {
    ...TOWING,
    chapter: 8,
    id: '8.12',
    position: 12,
    title: 'Ослын дохиог чирүүлж буй машин асаана',
    task: 'Та эвдэрсэн машиныг олсоор чирч байна: түүний ослын дохио анивчиж байгаа. Өөрийн машинд ослын дохио (H) бүү асаа — эргэх дохио тань харагдахгүй болно. Баруун дохио (E) асааж уулзвараас баруун тийш эргэ, цагт 40 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Чирүүлж яваа тээврийн хэрэгсэл ослын дохионы гэрлээ асааж явна. Чирч яваа машин эргэх, эгнээ солихдоо чиглэл заах гэрлээр дохио өгнө.',
    },
    tiles: plus(2, { control: 'none' }),
    player: { at: [0, 0], dir: 'n', turns: ['right'] },
    rules: ['towHazard', 'signal'],
    flaw: 'towHazard',
    flawReason: TOW_HAZARD_REASON,
    questions: ['8.10'],
  },
  {
    ...TOWING,
    chapter: 8,
    id: '8.13',
    position: 13,
    title: 'Ослын дохио ажиллахгүй машиныг чирэх',
    task: 'Чирэх гэж буй машины ослын дохио ажиллахгүй байна. Хөдлөхөөсөө өмнө ослын зогсолтын тэмдгийг (T) түүний ард бэхэл, дараа нь цагт 40 км-ээс хэтрүүлэлгүй замын төгсгөл хүртэл чир.',
    law: {
      clause: null,
      text: 'Чирүүлж яваа машины ослын дохионы гэрэл ажиллахгүй бол түүний ард ослын зогсолтын тэмдгийг бэхэлж чирнэ.',
    },
    tiles: column([0, 1, 2, 3, 4, 5]),
    player: { at: [0, 0], dir: 'n' },
    rules: ['towTriangle'],
    flaw: 'noTriangle',
    flawReason: TOW_TRIANGLE_REASON,
    questions: ['8.20'],
  },
  {
    chapter: 11,
    limitKmh: 80,
    id: '11.8',
    position: 8,
    title: 'Шөнө гэрлийн тусах зайд',
    task: 'Шөнө, гэрэлтүүлэггүй хотын гаднах зам: тэмдэг 80 зөвшөөрнө. Ойрын гэрэл (L) асаа, өөдөөс машин ирнэ. Ойрын гэрэл ~50 м гэрэлтүүлэх тул энэ зайд багтаж зогсохоор цагт 70 км-ээс бүү хэтрүүл.',
    law: {
      clause: null,
      text: 'Харанхуй, үзэгдэх орчин муу үед тээврийн хэрэгслийн бүрэн зогсох зай гэрлийн харагдах зайнаас хэтрэхгүй хурдаар явна. Ойрын гэрлээр цагт 80 км-ээр явах нь энэ шаардлагыг хангахгүй.',
    },
    tiles: signAt(
      column([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], { limitKmh: 80 }),
      [0, 0],
      [{ type: 'endTown', dir: 'n' }],
    ),
    player: { at: [0, 0], dir: 'n' },
    traffic: [
      { id: 'oncoming0', kind: 'car', route: { at: [0, 11], dir: 's' }, speedKmh: 60, delayS: 6 },
      { id: 'oncoming1', kind: 'car', route: { at: [0, 11], dir: 's' }, speedKmh: 60, delayS: 16 },
    ],
    night: true,
    rules: ['headlights', 'dipBeam', 'sightSpeed'],
    flaw: 'outrunLights',
    flawReason: SIGHT_SPEED_REASON,
    questions: ['11.3'],
  },
  {
    ...TOWING,
    chapter: 11,
    id: '11.9',
    position: 9,
    title: 'Чирэхэд 40',
    task: 'Та эвдэрсэн машиныг олсоор чирч байна. Хотын зам 60 км/ц зөвшөөрч байгаа ч чирэх үед цагт 40 км-ээс бүү хэтрүүл.',
    law: { clause: null, text: TOW_SPEED_LAW },
    tiles: signAt(column([0, 1, 2, 3, 4, 5, 6, 7]), [0, 0], [{ type: 'speed60', dir: 'n' }]),
    player: { at: [0, 0], dir: 'n' },
    traffic: [{ id: 'oncoming', kind: 'car', route: { at: [0, 7], dir: 's' }, speedKmh: 55 }],
    rules: [],
    flaw: 'speed',
    flawReason: REASON.speed(40),
    questions: ['11.13', '11.14'],
  },
];
