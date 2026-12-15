'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const EVERY_MS = 3_000;
const GIVE_UP_MS = 15 * 60_000;

/** Re-asks the server every 3 s while the payment is pending; after 15 minutes says it may take longer. */
export function RefreshWhilePending() {
  const router = useRouter();
  const [isWaitingLong, setIsWaitingLong] = useState(false);
  useEffect(() => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      if (Date.now() - startedAt >= GIVE_UP_MS) {
        window.clearInterval(timer);
        setIsWaitingLong(true);
        return;
      }
      router.refresh();
    }, EVERY_MS);
    return () => window.clearInterval(timer);
  }, [router]);
  if (isWaitingLong) {
    return (
      <p className="text-center text-white/70">
        Төлбөр хүлээгдэж байна. Төлсөн бол хэдэн минутын дараа автоматаар нээгдэнэ.
      </p>
    );
  }
  return <p className="animate-pulse text-center text-white/70">Төлбөр шалгаж байна…</p>;
}
