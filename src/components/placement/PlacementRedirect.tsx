import { redirect } from 'next/navigation';
import { needsPlacement } from '@/lib/placement';

/**
 * Sends a free user who has not finished the one-time placement test to /placement. Rendered next to
 * the page (in its own Suspense) so the page itself never waits for this check.
 */
export async function PlacementRedirect() {
  if (await needsPlacement()) redirect('/placement');
  return null;
}
