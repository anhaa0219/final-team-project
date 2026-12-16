import 'server-only';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { PRICE_MNT } from '@/lib/pricing';

// Wire.mn REST client (docs.wire.mn). No test mode: every key is live. Every network function
// throws on a missing key, a non-2xx answer, a timeout or a body that does not match; callers catch.

const API = 'https://api.wire.mn';
const TIMEOUT_MS = 10_000;
/** Wire signs `t + "." + body`; an older or newer timestamp than this is a replay. */
const SIGNATURE_TOLERANCE_SEC = 300;

/** The only operator switched on for our project: the QR and bank apps are shown on our own page. */
const PAY_OPERATOR = 'qpay';

/** What the buyer must do after confirm. Only the QR kind is used; any other kind parses to null. */
const NextAction = z
  .object({
    type: z.string(),
    qr: z
      .object({
        text: z.string().nullish(),
        image_url: z.string().nullish(),
        deeplinks: z.array(z.unknown()).nullish(),
      })
      .nullish(),
  })
  .nullish();

const BankApp = z.object({
  link: z.string().regex(/^[a-z][a-z0-9+.-]*:\/\//i),
  name: z.string(),
  description: z.string().nullish(),
  logo: z.url().nullish(),
});

export type PayApp = { link: string; label: string; logo: string | null };
export type PayQr = { image: string | null; apps: PayApp[] };

export const WireIntent = z.object({
  id: z.string().min(1),
  status: z.enum([
    'new',
    'requires_payment_method',
    'requires_action',
    'requires_capture',
    'processing',
    'succeeded',
    'canceled',
  ]),
  amount: z.number(),
  currency: z.string(),
  metadata: z
    .record(z.string(), z.string())
    .nullish()
    .transform((value) => value ?? {}),
  livemode: z.boolean(),
  next_action: NextAction,
});
export type WireIntent = z.infer<typeof WireIntent>;

/** The QR picture and bank-app links of a confirmed intent, or null when there is no QR to show. */
export function qrOf(intent: WireIntent): PayQr | null {
  const qr = intent.next_action?.type === 'qr' ? intent.next_action.qr : null;
  if (!qr) return null;
  const image =
    qr.image_url && /^(data:image\/png;base64,|https:\/\/)/.test(qr.image_url)
      ? qr.image_url
      : null;
  const apps = (qr.deeplinks ?? []).flatMap((item) => {
    const parsed = BankApp.safeParse(item);
    if (!parsed.success) return [];
    const { link, name, description, logo } = parsed.data;
    return [{ link, label: description || name, logo: logo?.startsWith('https://') ? logo : null }];
  });
  if (!image && apps.length === 0) return null;
  return { image, apps };
}

export const WireCharge = z.object({
  id: z.string().min(1),
  payment_intent: z.string().min(1),
  status: z.enum(['pending', 'succeeded', 'failed']),
  amount: z.number(),
  amount_refunded: z
    .number()
    .nullish()
    .transform((value) => value ?? 0),
});
export type WireCharge = z.infer<typeof WireCharge>;

export const WireEvent = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({
    id: z.string(),
    charge: z.string().nullish(),
    refunded_total: z.number().nullish(),
    amount: z.number().nullish(),
    status: z.string().nullish(),
  }),
});
export type WireEvent = z.infer<typeof WireEvent>;

const CheckoutSession = z.object({ url: z.url() });
const ChargeList = z.object({ data: z.array(z.unknown()) });

function apiKey(): string {
  const key = process.env.WIRE_API_KEY;
  if (!key) throw new Error('WIRE_API_KEY is not set');
  return key;
}

function appUrl(): string {
  const url = process.env.APP_URL?.replace(/\/+$/, '');
  if (!url) throw new Error('APP_URL is not set');
  return url;
}

async function wireFetch(path: string, init: { method: 'GET' | 'POST'; body?: object }) {
  const headers: Record<string, string> = { Authorization: `Bearer ${apiKey()}` };
  if (init.method === 'POST') {
    headers['Content-Type'] = 'application/json';
    headers['Idempotency-Key'] = randomUUID();
  }
  const response = await fetch(`${API}${path}`, {
    method: init.method,
    headers,
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Wire ${init.method} ${path} → ${response.status}`);
  const body: unknown = await response.json();
  return body;
}

/** A PaymentIntent of one month's price for this user (`metadata.user_id` ties it back to them). */
export async function createIntent(userId: string): Promise<WireIntent> {
  const body = await wireFetch('/v1/payment_intents', {
    method: 'POST',
    body: {
      amount: PRICE_MNT,
      currency: 'MNT',
      description: 'Жолооны сургалт — 30 хоног',
      metadata: { user_id: userId },
    },
  });
  return WireIntent.parse(body);
}

/** Opens the QPay invoice for an intent: afterwards `next_action` holds the QR and bank-app links. */
export async function confirmIntent(id: string): Promise<WireIntent> {
  return WireIntent.parse(
    await wireFetch(`/v1/payment_intents/${encodeURIComponent(id)}/confirm`, {
      method: 'POST',
      body: { operator: PAY_OPERATOR },
    }),
  );
}

/** Wire's hosted checkout page (QR + bank apps) for an intent: the fallback when confirm fails. */
export async function createCheckoutUrl(intentId: string): Promise<string> {
  const base = appUrl();
  const body = await wireFetch('/v1/checkout/sessions', {
    method: 'POST',
    body: {
      payment_intent: intentId,
      success_url: `${base}/pay/done?payment=${encodeURIComponent(intentId)}`,
      cancel_url: `${base}/pay`,
    },
  });
  return CheckoutSession.parse(body).url;
}

export async function getIntent(id: string): Promise<WireIntent> {
  return WireIntent.parse(
    await wireFetch(`/v1/payment_intents/${encodeURIComponent(id)}`, { method: 'GET' }),
  );
}

export async function getCharge(id: string): Promise<WireCharge> {
  return WireCharge.parse(
    await wireFetch(`/v1/charges/${encodeURIComponent(id)}`, { method: 'GET' }),
  );
}

/** The intent's succeeded charge, or null when it has none. */
export async function findChargeForIntent(intentId: string): Promise<WireCharge | null> {
  const body = await wireFetch(`/v1/charges?payment_intent=${encodeURIComponent(intentId)}`, {
    method: 'GET',
  });
  const charges = ChargeList.parse(body).data.flatMap((item) => {
    const parsed = WireCharge.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
  return charges.find((charge) => charge.status === 'succeeded') ?? null;
}

/**
 * Checks `WirePayment-Signature: t=<sec>,v1=<hex>` where v1 = HMAC-SHA256(secret, t + "." + body).
 * False (never throws) for a missing, malformed, wrong or stale signature.
 */
export function verifySignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSec: number,
): boolean {
  if (!header || !secret) return false;
  const parts = new Map<string, string[]>();
  for (const piece of header.split(',')) {
    const [key, ...rest] = piece.trim().split('=');
    if (!key || rest.length === 0) continue;
    parts.set(key, [...(parts.get(key) ?? []), rest.join('=')]);
  }
  const timestamp = parts.get('t')?.[0];
  const signatures = parts.get('v1') ?? [];
  if (!timestamp || !/^\d+$/.test(timestamp) || signatures.length === 0) return false;
  // Seconds per the docs; a 13-digit value is milliseconds, so read it as seconds too.
  const sentSec = timestamp.length >= 13 ? Number(timestamp) / 1000 : Number(timestamp);
  if (Math.abs(nowSec - sentSec) > SIGNATURE_TOLERANCE_SEC) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest();
  return signatures.some((signature) => {
    if (!/^[0-9a-f]+$/i.test(signature)) return false;
    const given = Buffer.from(signature, 'hex');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
