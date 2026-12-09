import { INFO_SIGNS } from '@/app/tests/_lib/signInfo';

// Замын тэмдгийн хэлбэр
export type SignShape =
  | 'warn' // анхааруулах: улаан хүрээтэй цагаан гурвалжин
  | 'yield' // «Зам тавьж өг»: доошоо харсан гурвалжин
  | 'stop' // улаан найман өнцөгт
  | 'priority' // «Гол зам»: шар ромб
  | 'endPriority' // «Гол замын төгсгөл»: зураастай ромб
  | 'prohibit' // хориглох: улаан хүрээтэй цагаан дугуй
  | 'noEntry' // «Орохыг хориглоно»: улаан дугуй, цагаан зураас
  | 'noStop' // зогсохыг хориглох: улаан хүрээтэй цэнхэр дугуй
  | 'mandatory' // заавал биелүүлэх: цэнхэр дугуй
  | 'info' // мэдээллийн: цэнхэр дөрвөлжин
  | 'service' // үйлчилгээний: цэнхэр хүрээтэй цагаан хавтан
  | 'plate' // нэмэлт хавтан: цагаан тэгш өнцөгт
  | 'railCross' // төмөр замын гарамын хөндлөн загалмай
  | 'railPost'; // гарамд ойртохыг заах улаан зураастай багана (text — зураасын тоо)

// Тэмдэг бүр: хэлбэр + дүрс (emoji-г нэг өнгөөр будна) эсвэл бичвэр. slash — улаан ташуу зураас
export type SignSpec = { shape: SignShape; glyph?: string; text?: string; slash?: boolean };

const warn = (glyph: string): SignSpec => ({ shape: 'warn', glyph });
const ban = (glyph: string, slash = false): SignSpec => ({ shape: 'prohibit', glyph, slash });
const must = (glyph: string): SignSpec => ({ shape: 'mandatory', glyph });

export const SIGNS = {
  // Анхааруулах
  crossroads: warn('✚'),
  lightsAhead: warn('🚦'),
  railBarrier: warn('🚧'),
  railNoBarrier: warn('🚂'),
  children: warn('🚸'),
  cyclists: warn('🚲'),
  roadworks: warn('👷'),
  cattle: warn('🐄'),
  animals: warn('🦌'),
  slippery: warn('〰'),
  steepDown: { shape: 'warn', text: '10%↘' },
  steepUp: { shape: 'warn', text: '10%↗' },
  twoWay: warn('⇅'),
  danger: warn('!'),
  roundaboutAhead: warn('🔄'),
  bend: warn('↱'),
  narrows: warn(')('),
  bump: warn('⌒'),
  falling: warn('🪨'),
  pedWarnPlain: warn('🚶'),
  equalCross: warn('✕'),
  sideRoad: warn('╋'),
  railCross: { shape: 'railCross' },
  railPost1: { shape: 'railPost', text: '1' },
  railPost2: { shape: 'railPost', text: '2' },
  railPost3: { shape: 'railPost', text: '3' },
  narrowsBoth: warn('▕▏'),
  doubleBend: warn('〽'),
  skid: warn('🚗〰'),
  cliff: warn('🚙⤵'),
  uneven: warn('⌒⌒'),
  aircraft: warn('✈'),
  tunnel: warn('🚇'),
  crosswind: warn('🌬'),
  chevronLeft: { shape: 'plate', text: '◀◀◀' },
  chevronRight: { shape: 'plate', text: '▶▶▶' },
  // Давуу эрх
  mainRoad: { shape: 'priority' },
  endMainRoad: { shape: 'endPriority', slash: true },
  giveWay: { shape: 'yield' },
  stop: { shape: 'stop', text: 'ЗОГС' },
  oncomingYield: ban('⇅'),
  oncomingPriority: { shape: 'info', glyph: '⇅' },
  // Хориглох
  noEntry: { shape: 'noEntry' },
  closed: ban(''),
  noCars: ban('🚗'),
  noTrucks: ban('🚚'),
  noMoto: ban('🏍'),
  noBikes: ban('🚲'),
  noPeds: ban('🚶'),
  noTractors: ban('🚜'),
  noTrailers: ban('🚚🚃'),
  noHorse: ban('🐎'),
  noCarts: ban('🛒'),
  noBuses: ban('🚌'),
  noLeft: ban('↰', true),
  noRight: ban('↱', true),
  noUTurn: ban('↶', true),
  noOvertake: ban('🚘🚗'),
  noTruckOvertake: ban('🚚🚗'),
  endNoOvertake: { shape: 'prohibit', glyph: '🚘🚗', slash: true },
  noHorn: ban('📯', true),
  speed20: { shape: 'prohibit', text: '20' },
  speed40: { shape: 'prohibit', text: '40' },
  speed50: { shape: 'prohibit', text: '50' },
  speed60: { shape: 'prohibit', text: '60' },
  speed70: { shape: 'prohibit', text: '70' },
  endSpeed40: { shape: 'prohibit', text: '40', slash: true },
  endSpeed50: { shape: 'prohibit', text: '50', slash: true },
  weight5: { shape: 'prohibit', text: '5t' },
  axle6: { shape: 'prohibit', text: '6t↕' },
  height35: { shape: 'prohibit', text: '3.5м' },
  width25: { shape: 'prohibit', text: '↔2.5' },
  distance50: { shape: 'prohibit', text: '←50м→' },
  noStopping: { shape: 'noStop', text: '✕' },
  noParking: { shape: 'noStop', slash: true },
  noParkingOdd: { shape: 'noStop', text: 'I' },
  noParkingEven: { shape: 'noStop', text: 'II' },
  dangerousGoods: ban('☢'),
  endAll: { shape: 'prohibit', slash: true },
  // Заавал биелүүлэх
  aheadOnly: must('⬆'),
  rightOnly: must('↱'),
  leftOnly: must('↰'),
  keepRight: must('↘'),
  keepLeft: must('↙'),
  keepBoth: must('↙↘'),
  leftRight: must('↰↱'),
  roundabout: must('🔄'),
  bikePath: must('🚲'),
  footPath: must('🚶'),
  minSpeed30: { shape: 'mandatory', text: '30' },
  minSpeed50: { shape: 'mandatory', text: '50' },
  endMinSpeed50: { shape: 'mandatory', text: '50', slash: true },
  trucksRight: must('🚚'),
  ...INFO_SIGNS,
} satisfies Record<string, SignSpec>;

export type CatalogSign = keyof typeof SIGNS;
