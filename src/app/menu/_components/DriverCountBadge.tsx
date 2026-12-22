import { groupDigits } from '../_lib/groupDigits';

/** Corner pill: «● 1 248 жолооч бүртгүүлсэн». The green dot pulses to say the number is live. */
export function DriverCountBadge({ count }: { count: number }) {
  return (
    <p className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-ink/70 px-3.5 py-2 backdrop-blur sm:px-4 sm:py-2.5 tiny:py-1.5!">
      <span aria-hidden className="relative flex h-2.5 w-2.5 flex-none">
        <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-400" />
      </span>
      <span className="leading-tight">
        <span className="block whitespace-nowrap font-display text-lg font-black tabular-nums sm:text-2xl tiny:text-lg!">
          {groupDigits(count)}
        </span>
        <span className="block whitespace-nowrap text-[11px] text-white/70 sm:text-xs">
          жолооч бүртгүүлсэн
        </span>
      </span>
    </p>
  );
}
