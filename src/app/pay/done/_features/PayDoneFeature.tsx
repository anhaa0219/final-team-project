import { auth } from '@clerk/nextjs/server';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';
import { AccessUnknown } from '@/components/AccessUnknown';
import { latestAccessUntil, paymentForUser, reconcilePayment } from '@/lib/payments';
import { formatDay } from '@/lib/pricing';
import { OUTLINE_BUTTON, PRIMARY_BUTTON } from '@/lib/ui';
import { DoneCard } from '../_components/DoneCard';
import { QrPay } from '../_components/QrPay';
import { loadQr } from '../_lib/loadQr';
import { RefreshWhilePending } from '../_components/RefreshWhilePending';

const PAYMENT_ID = /^pi_[A-Za-z0-9_]+$/;

type PayDoneProps = { searchParams: Promise<{ payment?: string | string[] }> };

/**
 * Where Wire sends the user back. Shows only the user's own payment (anyone else's → 404) and asks
 * Wire once more if it is not settled yet. The URL itself never unlocks anything.
 */
export async function PayDoneFeature({ searchParams }: PayDoneProps) {
  await connection();
  const { payment } = await searchParams;
  const intentId = Array.isArray(payment) ? payment[0] : payment;
  if (!intentId || !PAYMENT_ID.test(intentId)) notFound();
  const { userId } = await auth();
  if (!userId) redirect('/');

  let own = await paymentForUser(intentId, userId);
  if (own === null) notFound();
  if (own === undefined) return <AccessUnknown />;
  if (own.status !== 'paid' && own.status !== 'refunded') {
    await reconcilePayment(intentId);
    own = (await paymentForUser(intentId, userId)) ?? own;
  }

  if (own.status === 'paid') {
    const until = (await latestAccessUntil(userId)) ?? own.accessUntil;
    return (
      <DoneCard title="Нээгдлээ!" tone="ok">
        <p className="text-white/75">
          Бүх тест, симуляцийн бүх түвшин {until ? `${formatDay(until)} хүртэл` : ''} нээлттэй.
        </p>
        <Link href="/simulation" className={PRIMARY_BUTTON}>
          Симуляци эхлэх
        </Link>
        <Link href="/tests" className={OUTLINE_BUTTON}>
          800 тест
        </Link>
      </DoneCard>
    );
  }
  if (own.status === 'refunded') {
    return (
      <DoneCard title="Буцаасан төлбөр" tone="bad">
        <p className="text-white/75">Энэ төлбөрийг буцаасан.</p>
        <Link href="/pay" className={OUTLINE_BUTTON}>
          Төлбөрийн хуудас
        </Link>
      </DoneCard>
    );
  }
  if (own.status === 'failed' || own.status === 'canceled') {
    return (
      <DoneCard title="Төлбөр амжилтгүй" tone="bad">
        <p className="text-white/75">Төлбөр хийгдсэнгүй. Дахин оролдоно уу.</p>
        <Link href="/pay" className={PRIMARY_BUTTON}>
          Дахин төлөх
        </Link>
      </DoneCard>
    );
  }
  const qr = await loadQr(intentId);
  return (
    <DoneCard title={qr ? 'Төлбөр төлөх' : 'Түр хүлээнэ үү'} tone="wait">
      {qr && <QrPay qr={qr} amountMnt={own.amountMnt} />}
      <RefreshWhilePending />
      <Link href="/menu" className={OUTLINE_BUTTON}>
        Цэс рүү
      </Link>
    </DoneCard>
  );
}
