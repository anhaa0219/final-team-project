import 'server-only';
import { getIntent, qrOf, type PayQr } from '@/lib/wire';

/** The QR and bank apps of a pending payment, or null when Wire has none or cannot be reached. */
export async function loadQr(intentId: string): Promise<PayQr | null> {
  try {
    return qrOf(await getIntent(intentId));
  } catch (error) {
    console.error('loadQr failed', error);
    return null;
  }
}
