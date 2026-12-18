import type { BadgeTone } from '../_lib/labels';

const TONES: Record<BadgeTone, string> = {
  brand: 'bg-brand font-semibold text-black',
  gift: 'border border-brand/60 font-semibold text-brand',
  bad: 'border border-rose-400/50 text-rose-300',
  info: 'border border-sky-400/50 text-sky-300',
  muted: 'border border-white/15 text-white/60',
};

/** A small coloured pill for a user's or a payment's status. */
export function StatusBadge({ label, tone }: { label: string; tone: BadgeTone }) {
  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs ${TONES[tone]}`}>
      {label}
    </span>
  );
}
