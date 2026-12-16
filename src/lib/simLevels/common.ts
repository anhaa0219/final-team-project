// Pieces many chapters share: verdict texts the ghost must hit, light timings, simple traffic.
import type { Cell, Dir, LightDef, TrafficDef } from './types';

/** The judge's reason for each kind of mistake (must match `_lib/judge` exactly). */
export const REASON = {
  oncoming: 'Эсрэг урсгалын эгнээнд орлоо.',
  red: 'Улаан гэрлээр гарлаа.',
  yieldWalker: 'Явган зорчигчид зам тавьсангүй.',
  yieldCar: 'Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.',
  distance: 'Урд машинаас хэт ойртлоо.',
  turnLane: 'Эргэх эгнээнээс эргэсэнгүй.',
  signal: 'Эргэх, эгнээ солихоос өмнө дохио асаасангүй.',
  rightLane: 'Баруун эгнээ чөлөөтэй байхад зүүн эгнээгээр явлаа.',
  wrongTurn: 'Буруу тийш эргэлээ.',
  officer: 'Зохицуулагчийн дохиог зөрчлөө.',
  pass: 'Гүйцэж түрүүлэхийг хориглосон газар гүйцлээ.',
  uTurn: 'Буцаж эргэхийг хориглосон газар эргэлээ.',
  laneArrow: 'Эгнээний сумны заасан чиглэлээр явсангүй.',
  busLane: 'Автобусны эгнээгээр явлаа.',
  shoulder: 'Хөвөөгөөр явлаа.',
  bikeLane: 'Дугуйн эгнээгээр явлаа.',
  middleLane: 'Дунд эгнээгээр зөвшөөрөлгүй явлаа.',
  signalOff: 'Үйлдлээ хийсний дараа дохиог унтраасангүй.',
  solidLane: 'Эгнээ хоорондын үргэлжилсэн шугам давлаа.',
  yieldOncoming: 'Саадыг тойрохдоо өөдөөс ирж буй тээврийн хэрэгсэлд зам тавьсангүй.',
  yieldMerge: 'Нийлэхдээ замын урсгалд зам тавьсангүй.',
  keepClear: 'Түгжрэлтэй үед уулзвар, гарц дээр орж зогслоо.',
  noEntry: 'Орохыг хориглосон замд орлоо.',
  keepSide: 'Саадыг тэмдэгт заасан талаар тойрсонгүй.',
  reverse: 'Ухрахыг хориглосон газар ухарлаа.',
  onCarriageway: 'Зорчих хэсэг дээр зогслоо.',
  noTriangle: 'Ослын зогсолтын тэмдгийг байрлуулсангүй.',
  darkStop: 'Харанхуйд зогсохдоо гэрлээ асаасангүй.',
  speed: (limitKmh: number) => `Хурд хэтрүүллээ: ${limitKmh} км/ц.`,
  uphill: 'Уруудаж явахдаа өгсөж буй тээврийн хэрэгсэлд зам тавьсангүй.',
  againstRing: 'Тойргийг сумны эсрэг чиглэлд тойрлоо.',
} as const;

/** Lights at a row-2 junction that are red when the player arrives, green about 10 s later. */
export const RED_ON_ARRIVAL: LightDef = { greenS: 12, offsetS: 16 };
/** Lights that stay green while the player drives through. */
export const GREEN_WAVE: LightDef = { greenS: 40, offsetS: 0 };

/** Cars coming the other way along column 0, one every `everyS` seconds. */
export function oncoming(fromRow: number, count: number, everyS = 6, speedKmh = 50): TrafficDef[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `oncoming${i}`,
    kind: 'car' as const,
    route: { at: [0, fromRow] as Cell, dir: 's' as Dir },
    speedKmh,
    delayS: i * everyS,
  }));
}

/** A queue standing on column 0 north of a junction, zebra or crossing: the near car's front stops
 *  `frontM` metres along the player's route (its tail just past the place), a second car stands
 *  ahead of it, and both move on `goAfterS` seconds into the level. */
export function jamPast(frontM: number, goAfterS: number): TrafficDef[] {
  const car = (id: string, row: number, stopAtM: number, after: number): TrafficDef => ({
    id,
    kind: 'car',
    route: { at: [0, row], dir: 'n' },
    speedKmh: 30,
    stopAtM,
    goAfterS: after,
  });
  return [car('jam', 1, frontM - 40, goAfterS), car('jamAhead', 3, frontM - 106, goAfterS - 1)];
}

/** A slower vehicle ahead of the player on column 0. */
export function leader(kind: TrafficDef['kind'], speedKmh: number, lane = 0, row = 1): TrafficDef {
  return { id: 'lead', kind, route: { at: [0, row], dir: 'n', lane }, speedKmh };
}
