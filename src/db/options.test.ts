import { describe, expect, it } from 'vitest';
import { POOL_OPTIONS } from './options';

describe('database pool options', () => {
  // Supabase's transaction pooler (Supavisor, port 6543) drops queries pipelined on one connection:
  // their answers never arrive, and every page waiting on them hangs until Vercel kills it.
  it('never pipelines queries, one query per connection at a time', () => {
    expect(POOL_OPTIONS.max_pipeline).toBe(1);
  });

  it('gives up on a silent query within seconds, so pages show their fallback', () => {
    expect(POOL_OPTIONS.query_timeout).toBeGreaterThan(0);
    expect(POOL_OPTIONS.query_timeout + POOL_OPTIONS.cancel_timeout).toBeLessThanOrEqual(10);
  });

  it('cannot prepare statements, which the transaction pooler does not support', () => {
    expect(POOL_OPTIONS.prepare).toBe(false);
  });
});
