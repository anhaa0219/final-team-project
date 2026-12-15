# Admin dashboard — plan

Design: `docs/design/admin-dashboard.md`. Two PRs, each under 300 changed lines. Wire.mn checkout is
PR 3 and is **not** in this plan (it waits for the team's verified Wire account and the price decision).

## Global constraints

- Admin = Clerk `publicMetadata.role === 'admin'`, checked on the server with `currentUser()`.
  Everyone else gets `notFound()`. `/admin(.*)` is added to the protected routes in `src/proxy.ts`.
- Users come from Clerk (`clerkClient().users.getUserList({ limit: 100, orderBy: '-created_at' })`).
  Progress and payments come from Supabase through Drizzle. Each outside call is in `try/catch` and
  falls back to empty data; the page never crashes.
- `cacheComponents` is on: everything that reads the session or `searchParams` sits behind `<Suspense>`.
- Tier: `paid` if the user has a payment with `status === 'paid'` and `accessUntil` null or in the
  future; otherwise `free`. Revenue = sum of `amountMnt` over `paid` payments.
- `drizzle-kit push` only after PR 1 merges, and answer **no** if it offers to drop the unknown
  `users` table.

## Review focus

- A signed-in non-admin opening `/admin` sees 404, not the user list.
- Payments table not pushed yet (query throws): page still renders, tier = free for all, with a notice.
- Clerk API down: page renders with zero users and a notice, no raw error.
- `?tier=` with junk (`?tier=<script>`): treated as "all".
- A paid payment whose `accessUntil` has passed counts as free, and its amount still counts as revenue.

---

### PR 1 — `feat/admin-dashboard`: schema + data layer

**Files:** `src/db/schema.ts` (+`payments`), `src/app/admin/_lib/summary.ts`,
`src/app/admin/_lib/summary.test.ts`, `src/app/admin/_lib/loadAdminData.ts`, both docs.

**Interfaces (`summary.ts`, pure):**

- `type PaymentStatus = 'pending' | 'paid' | 'failed' | 'canceled'`
- `type AdminUser = { id: string; name: string; email: string | null; createdAt: number; lastActiveAt: number | null }`
- `type PaymentRow = { userId: string; amountMnt: number; status: PaymentStatus; paidAt: Date | null; accessUntil: Date | null }`
- `type UserRow = AdminUser & { lessonsPassed: number; tier: 'paid' | 'free'; lastPayment: { amountMnt: number; paidAt: Date } | null }`
- `type AdminStats = { signedUp: number; paid: number; free: number; revenueMnt: number; newThisWeek: number }`
- `tierOf(payments: PaymentRow[], now: Date): 'paid' | 'free'`
- `buildRows(users: AdminUser[], lessons: Map<string, number>, payments: PaymentRow[], now: Date): UserRow[]`
- `summarize(rows: UserRow[], payments: PaymentRow[], now: Date): AdminStats`
- `parseTierFilter(value: unknown): 'all' | 'paid' | 'free'` (zod; anything else → `'all'`)
- `filterRows(rows: UserRow[], filter: 'all' | 'paid' | 'free'): UserRow[]`

**`loadAdminData.ts` (server-only):** `loadAdminData(): Promise<{ rows: UserRow[]; stats: AdminStats; notices: string[] }>`.

- [ ] Write `summary.test.ts` first, run it, see it fail (module missing). Cases: paid + null
      `accessUntil` → paid; paid + expired → free; pending only → free; `lessonsPassed` defaults to 0;
      `lastPayment` is the newest paid one; revenue sums only `paid`; `newThisWeek` counts `createdAt`
      within 7 days of `now`; `parseTierFilter('paid')` → paid, `'<script>'` / `undefined` → all.
- [ ] Implement `summary.ts` until green. Add `payments` to `schema.ts` (index on `user_id`).
      Implement `loadAdminData.ts`.
- [ ] Gate: `npm run lint && npm run typecheck && npm test && npm run build`.
- [ ] Commit `feat: admin data layer and payments table`, push.

### PR 2 — `feat/admin-page` (stacked on PR 1): the `/admin` route

**Files:** `src/app/admin/page.tsx`, `_features/AdminFeature.tsx`, `_features/AdminDashboard.tsx`,
`_lib/requireAdmin.ts`, `_components/StatCards.tsx`, `_components/UserTable.tsx`,
`_components/TierBadge.tsx`, `_components/TierTabs.tsx`, `src/proxy.ts`.

- [ ] `requireAdmin(): Promise<void>` — `currentUser()`; not admin → `notFound()`.
- [ ] `page.tsx` renders `<AdminFeature searchParams={searchParams} />` (no await in the page).
      `AdminFeature` = static header + `<Suspense>` around `AdminDashboard`, which awaits
      `requireAdmin()`, `searchParams`, `loadAdminData()` and renders the stat cards, tabs, notices, table.
- [ ] Gate as above. Check in the browser as an admin and as a non-admin; screenshot for the PR.
- [ ] Commit `feat: /admin page with signups, tiers and payments`, push.
