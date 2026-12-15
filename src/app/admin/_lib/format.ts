const DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ulaanbaatar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** "2026-12-15" in Ulaanbaatar time, or "—" when there is no date. */
export function formatDate(value: number | Date | null): string {
  if (value === null) return '—';
  return DATE.format(value);
}

/** "15,000₮" — whole tögrög, thousands grouped. */
export function formatMnt(amount: number): string {
  return `${amount.toLocaleString('en-US')}₮`;
}
