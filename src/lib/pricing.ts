// The one place for the price and the length of a paid month.

/** One payment, in whole tögrög. */
export const PRICE_MNT = 19900;
/** Days one payment unlocks. */
export const ACCESS_DAYS = 30;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const ACCESS_MS = ACCESS_DAYS * DAY_MS;
/** The nav shows "Сунгах" when this many days or fewer are left. */
export const RENEW_WARNING_DAYS = 3;
/** Pending or failed payments younger than this are re-checked with Wire when a locked page opens. */
export const RECHECK_WINDOW_MS = 70 * 60 * 1000;

/** "19 900₮" — whole tögrög, thousands split by a normal space. */
export function formatMnt(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}₮`;
}

const DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ulaanbaatar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** "2027-01-14" in Ulaanbaatar time. */
export function formatDay(value: Date): string {
  return DATE.format(value);
}
