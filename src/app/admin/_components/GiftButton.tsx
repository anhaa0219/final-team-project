'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { ACCESS_MS, formatDay } from '@/lib/pricing';
import { giveGiftMonth, type GiftResult } from '../_lib/giftActions';
import { ConfirmDialog } from './ConfirmDialog';

type GiftButtonProps = {
  userId: string;
  name: string;
  email: string | null;
  /** End of the user's current month (ms), if they have one. */
  accessUntil: number | null;
};

/** "+1 сар": asks first, then gives the user 30 free days after their current month. */
export function GiftButton({ userId, name, email, accessUntil }: GiftButtonProps) {
  const router = useRouter();
  const [newEnd, setNewEnd] = useState<string | null>(null);
  const [result, setResult] = useState<GiftResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const ask = () => {
    const start = Math.max(Date.now(), accessUntil ?? 0);
    setNewEnd(formatDay(new Date(start + ACCESS_MS)));
    setResult(null);
  };
  const give = () =>
    startTransition(async () => {
      try {
        setResult(await giveGiftMonth(userId));
        router.refresh();
      } catch (error) {
        console.error('giveGiftMonth failed', error);
        setResult({ ok: false, label: 'Өгч чадсангүй. Дахин оролдоно уу.' });
      }
      setNewEnd(null);
    });

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={ask}
        className="whitespace-nowrap rounded-lg border border-brand/40 px-2.5 py-1 text-xs font-medium text-brand transition hover:bg-brand/10"
      >
        +1 сар
      </button>
      {result && (
        <span
          className={`whitespace-nowrap text-xs ${result.ok ? 'text-white/70' : 'text-rose-300'}`}
        >
          {result.label}
        </span>
      )}
      <ConfirmDialog
        open={newEnd !== null}
        title="1 сарын эрх бэлэглэх үү?"
        confirmLabel="OK, өгөх"
        isPending={isPending}
        onConfirm={give}
        onCancel={() => setNewEnd(null)}
      >
        <p>
          <span className="font-semibold text-white">{name}</span>
          {email && <span className="text-white/50"> · {email}</span>}
        </p>
        <p>30 хоногийн бүрэн эрхийг үнэгүй өгнө. Төлбөр авахгүй, орлогод орохгүй.</p>
        <p className="rounded-lg bg-white/[0.04] px-3 py-2 tabular-nums">
          Одоо: {accessUntil ? `${formatDay(new Date(accessUntil))} хүртэл` : 'эрхгүй'}
          <br />
          Өгсний дараа: <span className="font-semibold text-brand">{newEnd} хүртэл</span>
        </p>
      </ConfirmDialog>
    </div>
  );
}
