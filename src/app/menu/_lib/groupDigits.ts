/** 1248 → "1 248": a space between every three digits, as Mongolian numbers are written. */
export function groupDigits(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
