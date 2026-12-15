import { finalizePayment, markClosed, markRefunded, type RefundRef } from '@/lib/payments';
import { z } from 'zod';
import { getCharge, getIntent, verifySignature, WireEvent } from '@/lib/wire';

// Wire.mn → us. Only signed events count, and even then we re-read the intent from Wire's API
// before marking anything paid. 4xx = bad request (Wire stops); 5xx = our failure (Wire retries).

const HANDLED = new Set([
  'payment_intent.succeeded',
  'payment_intent.payment_failed',
  'payment_intent.canceled',
  'charge.refunded',
]);
/** Only the type is needed to decide; other events (endpoint.verification, …) may look different. */
const EventType = z.object({ type: z.string() });

const bad = (error: string) => Response.json({ error }, { status: 400 });
const ok = () => Response.json({ received: true });

async function refund(charge: string, refundedTotal: number): Promise<void> {
  const byCharge: RefundRef = { chargeId: charge };
  if ((await markRefunded(byCharge, refundedTotal)) !== 'missing') return;
  // The row may not know its charge id yet (paid before the charge was read): find it by intent.
  const wireCharge = await getCharge(charge);
  const result = await markRefunded({ intentId: wireCharge.payment_intent }, refundedTotal);
  if (result === 'missing') console.error('wire webhook: refund for unknown payment', charge);
}

async function handle(event: WireEvent): Promise<void> {
  const { data } = event;
  switch (event.type) {
    case 'payment_intent.succeeded': {
      const result = await finalizePayment(await getIntent(data.id), data.charge ?? null);
      if (result === 'missing' || result === 'rejected') {
        console.error(`wire webhook: succeeded intent ${result}`, data.id);
      }
      return;
    }
    case 'payment_intent.payment_failed':
      return markClosed(data.id, 'failed');
    case 'payment_intent.canceled':
      return markClosed(data.id, 'canceled');
    case 'charge.refunded': {
      if (!data.charge) {
        console.error('wire webhook: charge.refunded without a charge', data.id);
        return;
      }
      return refund(data.charge, data.refunded_total ?? data.amount ?? 0);
    }
    default:
      return; // endpoint.verification and events we do not use
  }
}

export async function POST(req: Request) {
  const secret = process.env.WIRE_WEBHOOK_SECRET ?? '';
  const rawBody = await req.text();
  const header = req.headers.get('WirePayment-Signature');
  if (!secret || !verifySignature(rawBody, header, secret, Math.floor(Date.now() / 1000))) {
    // Never log the secret or the signature itself: only what is missing or which part failed.
    console.error('wire webhook: rejected signature', {
      hasSecret: Boolean(secret),
      hasHeader: Boolean(header),
      headerKeys: header?.split(',').map((part) => part.split('=')[0]?.trim()),
      timestamp: header?.match(/t=(\d+)/)?.[1],
      now: Math.floor(Date.now() / 1000),
    });
    return bad('Invalid signature.');
  }
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return bad('Invalid body.');
  }
  const kind = EventType.safeParse(body);
  if (!kind.success) {
    console.error('wire webhook: event without a type');
    return bad('Invalid event.');
  }
  if (!HANDLED.has(kind.data.type)) return ok(); // signed, but not one we act on
  const event = WireEvent.safeParse(body);
  if (!event.success) {
    console.error('wire webhook: unexpected event shape', kind.data.type, event.error.issues);
    return bad('Invalid event.');
  }
  try {
    await handle(event.data);
    return ok();
  } catch (error) {
    console.error('wire webhook failed', event.data.type, event.data.id, error);
    return Response.json({ error: 'Could not process. Try again.' }, { status: 500 });
  }
}
