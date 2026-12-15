// Pure rules for who may open paid content. The server check that uses them is src/lib/access.ts.
import { ACCESS_MS, DAY_MS, RENEW_WARNING_DAYS } from '@/lib/pricing';

export type Access =
  { kind: 'admin' } | { kind: 'paid'; until: Date } | { kind: 'free' } | { kind: 'unknown' };

export function hasFullAccess(access: Access): boolean {
  return access.kind === 'admin' || access.kind === 'paid';
}

type DecideInput = {
  /** null = Clerk could not be read. */
  isAdmin: boolean | null;
  /** End of the user's paid chain: null = never paid / nothing active, undefined = DB failed. */
  latestUntil: Date | null | undefined;
  now: Date;
};

/**
 * Admin → paid → unknown → free. A failing service never turns a paying user into a free one
 * (that is `unknown`), and never unlocks anything on its own.
 */
export function decideAccess({ isAdmin, latestUntil, now }: DecideInput): Access {
  if (isAdmin === true) return { kind: 'admin' };
  if (latestUntil && latestUntil > now) return { kind: 'paid', until: latestUntil };
  if (isAdmin === null || latestUntil === undefined) return { kind: 'unknown' };
  return { kind: 'free' };
}

export type ChainLink = { id: string; accessFrom: Date; accessUntil: Date };

/**
 * A user's paid months, back to back: each starts at its payment, or when the one before it ends
 * if that is later. Pass only `paid` rows (refunded rows are left out, so later months move up).
 */
export function buildChain(rows: { id: string; paidAt: Date }[]): ChainLink[] {
  const sorted = [...rows].sort(
    (a, b) => a.paidAt.getTime() - b.paidAt.getTime() || a.id.localeCompare(b.id),
  );
  const chain: ChainLink[] = [];
  for (const row of sorted) {
    const previousEnd = chain.at(-1)?.accessUntil.getTime() ?? 0;
    const from = new Date(Math.max(row.paidAt.getTime(), previousEnd));
    chain.push({ id: row.id, accessFrom: from, accessUntil: new Date(from.getTime() + ACCESS_MS) });
  }
  return chain;
}

export type NavBadge = { kind: 'premium' } | { kind: 'until'; until: Date; renew: boolean } | null;

/** What the top bar shows: a "Premium" offer, the paid end date (with "Сунгах" near the end), or nothing. */
export function navBadge(access: Access, now: Date): NavBadge {
  if (access.kind === 'free') return { kind: 'premium' };
  if (access.kind !== 'paid') return null;
  const renew = access.until.getTime() - now.getTime() <= RENEW_WARNING_DAYS * DAY_MS;
  return { kind: 'until', until: access.until, renew };
}
