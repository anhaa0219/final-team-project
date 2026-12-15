import Link from 'next/link';

type BackLinkProps = { href: string; label?: string };

/** "← Буцах" to the screen one level up: a fixed parent, so deep links work too. 44 px tall. */
export function BackLink({ href, label = 'Буцах' }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="-ml-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-brand"
    >
      <span aria-hidden>←</span>
      {label}
    </Link>
  );
}
