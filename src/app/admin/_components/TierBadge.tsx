import type { Tier } from '../_lib/summary';

/** "Төлсөн" in brand yellow, "Үнэгүй" in muted grey. */
export function TierBadge({ tier }: { tier: Tier }) {
  if (tier === 'paid') {
    return (
      <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-black">
        Төлсөн
      </span>
    );
  }
  return (
    <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs text-white/60">
      Үнэгүй
    </span>
  );
}
