import 'server-only';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const url = process.env.DATABASE_URL;

// Supabase pooler (transaction mode) does not support prepared statements. Short timeouts so a
// frozen or stuck serverless instance cannot hold a pooler slot for long: idle connections close
// after 20 s, every connection is replaced after 5 min, and a connect attempt gives up after 10 s.
const client = url
  ? postgres(url, {
      prepare: false,
      max: 5,
      idle_timeout: 20,
      max_lifetime: 60 * 5,
      connect_timeout: 10,
    })
  : null;

/** Null when DATABASE_URL is not set — callers must handle it. */
export const db = client ? drizzle(client, { schema }) : null;
