import 'server-only';
import { currentUser } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';

/**
 * Stops rendering with a 404 unless the signed-in user is an admin. Admins are marked in the
 * Clerk dashboard: Users → user → Metadata → Public → {"role":"admin"}. Read on the server only.
 */
export async function requireAdmin(): Promise<void> {
  const user = await currentUser();
  if (user?.publicMetadata.role !== 'admin') notFound();
}
