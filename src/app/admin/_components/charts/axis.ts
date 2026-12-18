/**
 * A round top for a value axis, at least `max`: 2, 4, 10, 20, 40, 100… so the middle tick is a
 * whole number too.
 */
export function niceMax(max: number): number {
  if (max <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 4, 10].find((factor) => factor * power >= max) ?? 10;
  return step * power;
}

/** "12 400" / "1.2сая": full under a million, compact above. */
export function compact(value: number): string {
  if (value >= 1_000_000) return `${Math.round(value / 100_000) / 10}сая`;
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
