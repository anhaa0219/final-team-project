/**
 * Postgres client settings for Supabase's transaction pooler (Supavisor, port 6543) on Vercel.
 *
 * - `prepare: false`: the transaction pooler cannot keep prepared statements.
 * - `max_pipeline: 1`: the pooler drops queries pipelined on one connection; their answers never
 *   arrive. With several users at once the client pipelined (its default is 100 per connection),
 *   and every page on that server hung on "Ачаалж байна…" until Vercel killed it after 300 s.
 * - `query_timeout` + `cancel_timeout`: if the pooler or the network still goes silent, a query
 *   gives up after 5 s, its connection is closed 3 s later and the pool reconnects. Callers catch
 *   the error, log it and show their fallback.
 * - `idle_timeout`, `max_lifetime`, `connect_timeout`: a frozen or stuck serverless instance cannot
 *   hold a pooler slot for long.
 */
export const POOL_OPTIONS = {
  prepare: false,
  max: 5,
  max_pipeline: 1,
  query_timeout: 5,
  cancel_timeout: 3,
  idle_timeout: 20,
  max_lifetime: 60 * 5,
  connect_timeout: 10,
} as const;
