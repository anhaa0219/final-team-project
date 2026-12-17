const DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ulaanbaatar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const TIME = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ulaanbaatar',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** "2026-12-15" in Ulaanbaatar time, or "—" when there is no date. */
export function formatDate(value: number | Date | null): string {
  if (value === null) return '—';
  return DATE.format(value);
}

/** "2026-12-15 10:42" (24-hour clock) in Ulaanbaatar time. */
export function formatDateTime(value: number | Date): string {
  return `${DATE.format(value)} ${TIME.format(value)}`;
}
