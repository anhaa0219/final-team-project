'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { takeBackGift, type GiftResult } from '../_lib/giftActions';
import { ConfirmDialog } from './ConfirmDialog';

/** "Бэлэг цуцлах": asks first, then takes back a gift month given by mistake. */
export function CancelGiftButton({ paymentId, userName }: { paymentId: string; userName: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<GiftResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const cancel = () =>
    startTransition(async () => {
      try {
        setResult(await takeBackGift(paymentId));
        router.refresh();
      } catch (error) {
        console.error('takeBackGift failed', error);
        setResult({ ok: false, label: 'Цуцалж чадсангүй. Дахин оролдоно уу.' });
      }
      setIsOpen(false);
    });
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="whitespace-nowrap rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white/70 transition hover:border-rose-400/50 hover:text-rose-300"
      >
        Бэлэг цуцлах
      </button>
      {result && (
        <span className={`text-xs ${result.ok ? 'text-white/70' : 'text-rose-300'}`}>
          {result.label}
        </span>
      )}
      <ConfirmDialog
        open={isOpen}
        title="Бэлгийн сарыг цуцлах уу?"
        confirmLabel="OK, цуцлах"
        isPending={isPending}
        onConfirm={cancel}
        onCancel={() => setIsOpen(false)}
      >
        <p>
          <span className="font-semibold text-white">{userName}</span>-ийн энэ 30 хоног хасагдана.
          Дараагийн сарууд нь урагшилна.
        </p>
      </ConfirmDialog>
    </div>
  );
}
