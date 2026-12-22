import { getDriverCount } from '@/lib/driverCount';
import { DriverCountBadge } from './DriverCountBadge';

/** All-time sign-ups in the corner of «Нүүр». Shows nothing if Clerk could not be read. */
export async function DriverCount() {
  const count = await getDriverCount();
  if (count === null) return null;
  return <DriverCountBadge count={count} />;
}
