import type { Point } from './days';
import { dayKey } from './days';

/** One row of `user_activity`: the user opened the site that (Ulaanbaatar) day. */
export type ActivityRow = { userId: string; day: string };

/** Everything that proves a user was on the site on a given day. */
export type ActivitySignals = {
  /** Recorded visits (from the day tracking started). */
  visits: ActivityRow[];
  /** Clerk's last-seen time per user. */
  lastSeen: { userId: string; at: number | null }[];
  /** Things users did, each with its time: level passes, payments started, feedback sent. */
  actions: { userId: string; at: Date }[];
};

/** user → the days they were active. Sign-up time is left out (the Clerk move reset it). */
export function activeDaysByUser(signals: ActivitySignals): Map<string, Set<string>> {
  const byUser = new Map<string, Set<string>>();
  const add = (userId: string, day: string) => {
    const days = byUser.get(userId) ?? new Set<string>();
    days.add(day);
    byUser.set(userId, days);
  };
  for (const visit of signals.visits) add(visit.userId, visit.day);
  for (const seen of signals.lastSeen) if (seen.at !== null) add(seen.userId, dayKey(seen.at));
  for (const action of signals.actions) add(action.userId, dayKey(action.at));
  return byUser;
}

/** How many users were active on each of `days`. */
export function dailyActive(byUser: Map<string, Set<string>>, days: string[]): Point[] {
  return days.map((day) => {
    let value = 0;
    for (const active of byUser.values()) if (active.has(day)) value += 1;
    return { key: day, label: day.slice(5), value, tip: `${day} · ${value} идэвхтэй` };
  });
}

/** Users active on at least one of `days`. */
export function activeOnAny(byUser: Map<string, Set<string>>, days: string[]): number {
  let count = 0;
  for (const active of byUser.values()) if (days.some((day) => active.has(day))) count += 1;
  return count;
}

/** The newest day the user was active, or null. Day keys sort as text. */
export function lastActiveDay(days: Set<string> | undefined): string | null {
  if (!days || days.size === 0) return null;
  return [...days].reduce((max, day) => (day > max ? day : max));
}
