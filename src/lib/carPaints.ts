// The paints a car can have: picked for the simulation, clicked through on the home page.
export const CAR_PAINTS = [
  { label: 'Цагаан', hex: '#eef1f4' }, // the first one is what everybody starts with
  { label: 'Шар', hex: '#ffc400' },
  { label: 'Улаан', hex: '#d63a2f' },
  { label: 'Цэнхэр', hex: '#2f7dd6' },
  { label: 'Ногоон', hex: '#1aa38a' },
  { label: 'Ягаан', hex: '#7a4cc2' },
  { label: 'Хар', hex: '#16181c' },
] as const;

export type CarPaint = (typeof CAR_PAINTS)[number]['hex'];

export const DEFAULT_PAINT: CarPaint = CAR_PAINTS[0].hex;

export function isCarPaint(value: unknown): value is CarPaint {
  return CAR_PAINTS.some(({ hex }) => hex === value);
}
