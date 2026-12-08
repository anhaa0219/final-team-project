import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const url = process.env.DATABASE_URL;

// Supabase pooler (transaction mode) does not support prepared statements.
const client = url ? postgres(url, { prepare: false, max: 5 }) : null;

/** Null when DATABASE_URL is not set — callers must handle it. */
export const db = client ? drizzle(client, { schema }) : null;
