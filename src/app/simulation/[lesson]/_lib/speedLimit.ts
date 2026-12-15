// Going over the speed limit fails the drive at once, with no grace time.
// The speed readout rounds, so "over" starts where it would show limit + 1 (61 on a 60 road).
const OVER_BY_KMH = 0.5;

export function isOverLimit(speedKmh: number, limitKmh: number): boolean {
  return speedKmh >= limitKmh + OVER_BY_KMH;
}
