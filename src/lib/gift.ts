// A free month an admin gives from /admin. It is a `payments` row like a paid month (status `paid`,
// 0₮), so it stacks onto the user's chain the same way; its id says it is a gift and who gave it.

const PREFIX = 'gift_';

/** `gift_<ms since 1970>_<admin's Clerk id>`: unique per click, and it records the giver. */
export function giftId(adminId: string, now: Date): string {
  return `${PREFIX}${now.getTime()}_${adminId}`;
}

export function isGift(paymentId: string): boolean {
  return paymentId.startsWith(PREFIX);
}

/** The Clerk id of the admin who gave the gift, or null for a normal payment. */
export function giftGranter(paymentId: string): string | null {
  if (!isGift(paymentId)) return null;
  const rest = paymentId.slice(PREFIX.length);
  const split = rest.indexOf('_');
  return split === -1 ? null : rest.slice(split + 1);
}
