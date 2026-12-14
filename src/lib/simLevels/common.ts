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
  speed: (limitKmh: number) => `Хурд хэтрүүллээ: ${limitKmh} км/ц.`,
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

/** A slower vehicle ahead of the player on column 0. */
export function leader(kind: TrafficDef['kind'], speedKmh: number, lane = 0, row = 1): TrafficDef {
  return { id: 'lead', kind, route: { at: [0, row], dir: 'n', lane }, speedKmh };
}
