'use client';
import { useFormStatus } from 'react-dom';
import { PRIMARY_BUTTON } from '@/lib/ui';

/** Submit button of the checkout form; disabled while Wire's page is being opened. */
export function PayButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${PRIMARY_BUTTON} w-full disabled:cursor-wait disabled:opacity-70`}
    >
      {pending ? 'Төлбөр рүү шилжиж байна…' : label}
    </button>
  );
}
