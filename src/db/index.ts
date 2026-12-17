import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { POOL_OPTIONS } from './options';
import * as schema from './schema';

const url = process.env.DATABASE_URL;

// Why each setting: see ./options.ts (in short, the Supabase pooler hangs on pipelined queries).
const client = url ? postgres(url, POOL_OPTIONS) : null;

/** Null when DATABASE_URL is not set — callers must handle it. */
export const db = client ? drizzle(client, { schema }) : null;
