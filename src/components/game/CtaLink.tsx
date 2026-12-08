import Link from 'next/link';
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from '@/lib/ui';
import { ArrowCircle } from './ArrowCircle';

type CtaLinkProps = { href: string; label: string; variant?: 'primary' | 'outline' };

/** Pill button + arrow bubble, the main call-to-action shape of the app. */
export function CtaLink({ href, label, variant = 'primary' }: CtaLinkProps) {
  const isPrimary = variant === 'primary';
  return (
    <Link href={href} className="group pointer-events-auto inline-flex items-center gap-1.5">
      <span className={isPrimary ? PRIMARY_BUTTON : OUTLINE_BUTTON}>{label}</span>
      <ArrowCircle filled={isPrimary} />
    </Link>
  );
}
