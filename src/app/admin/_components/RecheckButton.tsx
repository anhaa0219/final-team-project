'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { recheckPayment, type RecheckResult } from '../_lib/recheckPayment';

/** Asks the server to re-read one payment from Wire, then shows the new status and refreshes. */
export function RecheckButton({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const [result, setResult] = useState<RecheckResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const recheck = () =>
    startTransition(async () => {
      try {
        setResult(await recheckPayment(paymentId));
        router.refresh();
      } catch (error) {
        console.error('recheckPayment failed', error);
        setResult({ ok: false, label: 'Шалгаж чадсангүй. Дахин оролдоно уу.' });
      }
    });
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={recheck}
        disabled={isPending}
        className="whitespace-nowrap rounded-full border border-brand/50 px-3 py-1 text-xs text-brand transition hover:bg-brand/10 disabled:opacity-60"
      >
        {isPending ? 'Шалгаж байна…' : 'Wire-ээс шалгах'}
      </button>
      {result && (
        <span className={`text-xs ${result.ok ? 'text-white/70' : 'text-rose-300'}`}>
          {result.label}
        </span>
      )}
    </div>
  );
}
