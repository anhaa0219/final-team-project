import 'server-only';
import { currentUser } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { CLERK_TIMEOUT_MS, withTimeout } from '@/lib/timeout';

/**
 * Stops rendering with a 404 unless the signed-in user is an admin. Admins are marked in the
 * Clerk dashboard: Users → user → Metadata → Public → {"role":"admin"}. Read on the server only.
 * If Clerk does not answer in time the page fails at once instead of loading forever.
 */
export async function requireAdmin(): Promise<void> {
  await connection(); // Clerk and the database only during the real request
  const user = await withTimeout(currentUser(), CLERK_TIMEOUT_MS, 'Clerk currentUser');
  if (user?.publicMetadata.role !== 'admin') notFound();
}
