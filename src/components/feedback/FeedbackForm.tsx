'use client';
import { useState, useTransition } from 'react';
import { sendFeedback } from '@/lib/feedback';
import { ACCENT_GRADIENT, PANEL } from '@/lib/ui';

const MAX_LENGTH = 1000;

type FeedbackFormProps = {
  pagePath: string;
  onClose: () => void;
};

/** The small "Санал хүсэлт" panel: one text box, sent to the developers through a server action. */
export function FeedbackForm({ pagePath, onClose }: FeedbackFormProps) {
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<{ saved: boolean; text: string } | null>(null);
  const [isSending, startSending] = useTransition();
  const isEmpty = message.trim().length === 0;

  function submitFeedback(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isEmpty || isSending) return;
    startSending(async () => {
      try {
        const response = await sendFeedback({ message, pagePath });
        setResult({ saved: response.saved, text: response.message });
        if (response.saved) setMessage('');
      } catch (error) {
        console.error('sendFeedback call failed', error);
        setResult({ saved: false, text: 'Илгээж чадсангүй. Дахин оролдоно уу.' });
      }
    });
  }

  return (
    <form
      onSubmit={submitFeedback}
      aria-label="Санал хүсэлт"
      className={`${PANEL} flex w-[min(20rem,calc(100vw-2rem))] flex-col gap-3 bg-ink/95 p-4 shadow-2xl`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-lg font-black text-brand">Санал хүсэлт</p>
          <p className="text-xs text-white/60">Хөгжүүлэгчдэд шууд хүрнэ</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Хаах"
          className="rounded-full px-2 text-xl leading-none text-white/60 transition hover:text-white"
        >
          ×
        </button>
      </div>
      <textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        maxLength={MAX_LENGTH}
        rows={4}
        autoFocus
        placeholder="Юу сайжруулах вэ? Алдаа олсон уу?"
        className="resize-none rounded-2xl border border-white/15 bg-black/40 p-3 text-base text-white outline-none placeholder:text-white/40 focus:border-brand/70 lg:text-sm"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] tabular-nums text-white/40">
          {message.length}/{MAX_LENGTH}
        </span>
        <button
          type="submit"
          disabled={isEmpty || isSending}
          className={`rounded-full ${ACCENT_GRADIENT} px-5 py-2 text-sm font-semibold text-black transition hover:brightness-110 disabled:opacity-50`}
        >
          {isSending ? 'Илгээж байна…' : 'Илгээх'}
        </button>
      </div>
      {result && (
        <p
          role="status"
          className={`text-sm ${result.saved ? 'text-emerald-300' : 'text-red-300'}`}
        >
          {result.text}
        </p>
      )}
    </form>
  );
}
