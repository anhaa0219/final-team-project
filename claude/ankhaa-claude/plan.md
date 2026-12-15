# Wire.mn monthly access (19 900₮ / 30 days) — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Status:** Tasks 0–9 **built** (2026-12-15). Only Task 10 (go live) is left; it needs a public HTTPS
address (domain). The whole build lands as **one commit** on one branch (the user's call, 2026-12-15).

**Goal:** Lock simulation levels 2..last of every chapter and all 800 tests behind a 30-day 19 900₮
Wire.mn payment; admins (the 4 teammates) are always unlocked; a refund drops that month; `/admin`
shows every user's and every payment's state.

**Architecture:** One server-side decision (`getAccess()` in `src/lib/access.ts`) feeds every locked
page, server action and data hand-off; `proxy.ts` only keeps login. Payments go through Wire's hosted
checkout; a row is `pending` at checkout and changes state only after our server reads Wire's API
(webhook, return page, pending re-check, or the admin "Wire-ээс шалгах" button). Each user's paid
months form one chain that is recomputed on every payment and refund.

**Tech stack:** Next.js 16.5 (App Router, `cacheComponents`), Clerk 7, Drizzle 0.45 + postgres-js
(Supabase pooler, `prepare: false`), zod 4, `fetch` + `node:crypto` (no Wire SDK).

**Spec:** `claude/ankhaa-claude/design.md` (read it first; this plan argues from it).

## Global constraints

- `PRICE_MNT = 19900`, `ACCESS_DAYS = 30` (`ACCESS_MS = 30 * 24 * 60 * 60 * 1000`),
  `RENEW_WARNING_DAYS = 3`, `RECHECK_WINDOW_MS = 70 * 60 * 1000`. All in `src/lib/pricing.ts`.
  Money shown as `19 900₮` (`formatMnt`, normal space).
- Admin = Clerk `publicMetadata.role === 'admin'` via `currentUser()`, server only.
- Free tier = `position === 1` of every chapter (chapter 0 included). Every other level and all tests
  need admin or paid. Chapters have different level counts: never hard-code 4.
- `Access = { kind: 'admin' } | { kind: 'paid'; until: Date } | { kind: 'free' } | { kind: 'unknown' }`.
  `unknown` (DB or Clerk failed) never redirects to `/pay` and never shows locked content: it renders
  `<AccessUnknown />` ("Шалгаж чадсангүй. Дахин оролдоно уу.").
- **Access chain:** a user's `paid` rows ordered by `paid_at` (then `id`):
  `access_from = max(paid_at, previous.access_until)`, `access_until = access_from + ACCESS_MS`.
  `refunded` rows are skipped. Recomputed for the whole user inside one transaction that first runs
  `select pg_advisory_xact_lock(hashtext(<userId>))`. A user is paid iff `max(access_until) > now`.
- **Trusted success:** `status === 'succeeded'`, `amount === 19900`, `currency === 'MNT'`,
  `metadata.user_id === row.userId`, `livemode === true`, row `amountMnt === 19900`.
  `paid` is set with `WHERE id = $1 AND status NOT IN ('paid', 'refunded')`.
- **Refund:** charge `amount_refunded > 0`, or a `charge.refunded` event → row `refunded`
  (`refunded_at = now`, `refunded_mnt = refunded_total ?? amount_refunded`), then recompute the chain.
- Wire: base `https://api.wire.mn`, `Authorization: Bearer ${WIRE_API_KEY}`, `Idempotency-Key:
  crypto.randomUUID()` on every POST, `AbortSignal.timeout(10_000)`. Intent body: `amount: 19900`,
  `currency: 'MNT'`, `metadata: { user_id }`, `description: 'Жолооны сургалт — 30 хоног'`.
- Webhook header `WirePayment-Signature: t=<sec>,v1=<hex>`; `v1 = hex(HMAC_SHA256(secret, t + '.' + rawBody))`;
  reject if `|now - t| > 300`; compare with `timingSafeEqual`.
- Env (read only in `src/lib/` and `src/app/api/`): `WIRE_API_KEY` (exists), new `WIRE_WEBHOOK_SECRET`,
  new `APP_URL` (absolute `https://…`, no trailing slash). Add the new two, empty, to `.env.example`.
- Locked pages and the questions they carry: no `'use cache'`, no `generateStaticParams`; behind `<Suspense>`.
- Code quality: files ≤ 350 lines, no `any`, `console.error` only, every outside call in `try/catch`,
  user-facing errors in Mongolian without raw messages, thin `page.tsx`, `@/` imports.
- **Tests are scratch-only** (no `*.test.ts` in the repo). See "Scratch test harness".

## Review focus

1. Webhook arrives twice, or webhook + return page + admin re-check race → one month, not two
   (Task 3 `finalize twice extends once`).
2. A user pays twice, then the **first** payment is refunded → the second month moves to start at
   its own `paid_at`; the user keeps exactly 30 days from that payment, not 60, not 0
   (Task 1 chain table + Task 3 `refund first of two`).
3. First attempt `payment_failed`, then the same intent succeeds and the success webhook is lost →
   still unlocked: `failed` rows can become `paid`, and the re-check covers `pending` **and** `failed`
   rows younger than 70 minutes (Task 3 `failed row can still be paid`).
4. Database down while a paid user opens level 3 → `AccessUnknown`, not `/pay` (Task 1 table; browser
   check in Task 6 with `DATABASE_URL` blanked).
5. Free user hand-types `/tests/play?topic=3`, `/simulation/14.3`, `/simulation/14.3?q=…`, calls
   `recordLevelPass` for 14.3, or opens `/admin` → `/pay` / `saved: false` / 404, and no question text
   in the HTML (Task 6, Task 7 browser checks with `view-source:`).

---

## Prerequisites

- [ ] Public HTTPS address (custom domain, or the free `*.vercel.app` one) — needed only for Task 10.
- [ ] Wire account approved, operator connected and switched on for the project.

## Scratch test harness (outside the repo; delete after)

In a temp folder `$S` (for example `%TEMP%\wiretests`):
- `$S\node_modules` = junction to the repo's `node_modules`
  (`New-Item -ItemType Junction -Path "$S\node_modules" -Target "<repo>\node_modules"`).
- `$S\empty.ts` = `export {};`
- `$S\vitest.config.mts`: `resolve.alias = { '@': '<repo>/src', 'server-only': '$S/empty.ts' }`,
  `test: { environment: 'node', include: ['**/*.test.ts'], exclude: ['node_modules/**'] }`.

Run from `$S`: `npx vitest run --config vitest.config.mts <file>` (verified working 2026-12-15).
DB checks: `npx tsx <file>` with `.env.local` values loaded; they use user id `plancheck_<random>`
and delete their rows in `finally`. Delete `$S` at the end.

---

### Task 0: Schema (before the first push)

**Files:** Modify `src/db/schema.ts`; create `src/types/payments.ts`; modify `src/app/admin/_lib/summary.ts`.

- [ ] `payments.status` enum gains `'refunded'`. New columns: `chargeId: text('charge_id').unique()`,
      `accessFrom: timestamp('access_from', { withTimezone: true })`,
      `refundedAt: timestamp('refunded_at', { withTimezone: true })`, `refundedMnt: integer('refunded_mnt')`.
- [ ] `src/types/payments.ts` exports `PaymentStatus = 'pending' | 'paid' | 'failed' | 'canceled' | 'refunded'`;
      `summary.ts` imports and re-exports it.
- [ ] `npm run typecheck`, then `npm run db:push` (answer **no** to dropping `users`). Check:
      `to_regclass('public.payments')` is not null.

### Task 1: Price and access rules (pure)

**Files:** Create `src/lib/pricing.ts`, `src/lib/accessRules.ts`. Scratch `$S/accessRules.test.ts`.

**Produces:**
- `pricing.ts`: the constants above, `formatMnt(amount: number): string`.
- `accessRules.ts`: `type Access`; `hasFullAccess(access: Access): boolean`;
  `decideAccess(input: { isAdmin: boolean | null; latestUntil: Date | null | undefined; now: Date }): Access`
  (`isAdmin: null` = Clerk failed; `latestUntil: undefined` = DB failed);
  `buildChain(rows: { id: string; paidAt: Date }[]): { id: string; accessFrom: Date; accessUntil: Date }[]`;
  `navBadge(access: Access, now: Date): { kind: 'premium' } | { kind: 'until'; until: Date; renew: boolean } | null`.

- [ ] **Step 1: failing tests.**
  - `decideAccess` (now = `2027-01-01T00:00:00Z`): `true/undefined → admin`; `false/01-02 → paid(01-02)`;
    `null/01-02 → paid`; `false/2026-12-31 → free`; `false/null → free`; `null/null → unknown`;
    `false/undefined → unknown`; `null/undefined → unknown`; `false/exactly now → free`.
  - `buildChain`: one row → from = paidAt, until = +30d; rows paid 01-01 and 01-05 → second from = 01-31,
    until = 03-02; rows paid 01-01 and 03-01 (gap) → second from = 03-01; input out of order is sorted;
    empty → empty.
  - `navBadge`: free → premium; admin, unknown → null; paid 5 days left → `renew: false`; 3 days → `renew: true`.
  - `formatMnt(19900) === '19 900₮'`, `formatMnt(0) === '0₮'`.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement (`decideAccess` order: admin → paid → unknown → free).
- [ ] **Step 4:** run → PASS; `npm run lint && npm run typecheck`.

### Task 2: Wire client

**Files:** Create `src/lib/wire.ts` (`server-only`). Scratch `$S/wire.test.ts`.

**Produces:**
- zod + types: `WireIntent { id; status: 'new' | 'requires_payment_method' | 'requires_action' |
  'requires_capture' | 'processing' | 'succeeded' | 'canceled'; amount: number; currency: string;
  metadata: Record<string, string>; livemode: boolean }`;
  `WireCharge { id; payment_intent: string; status: 'pending' | 'succeeded' | 'failed'; amount: number; amount_refunded: number }`;
  `WireEvent { id: string; type: string; data: { id: string; charge?: string; refunded_total?: number; status?: string } }`.
- `createIntent(userId: string): Promise<WireIntent>` — POST `/v1/payment_intents`.
- `createCheckoutUrl(intentId: string): Promise<string>` — POST `/v1/checkout/sessions`,
  `success_url: ${APP_URL}/pay/done?payment=${intentId}`, `cancel_url: ${APP_URL}/pay`.
- `getIntent(id: string): Promise<WireIntent>` — GET `/v1/payment_intents/{id}`.
- `getCharge(id: string): Promise<WireCharge>` — GET `/v1/charges/{id}`.
- `findChargeForIntent(intentId: string): Promise<WireCharge | null>` — GET `/v1/charges?payment_intent=…`,
  first `succeeded` charge in `data`.
- `verifySignature(rawBody: string, header: string | null, secret: string, nowSec: number): boolean`.
- Network functions **throw** on missing env, non-2xx, timeout or a body failing zod; never log the key.

- [ ] **Step 1: failing tests:** `verifySignature` accepts (secret `whsec_test`, body `{"a":1}`,
      `t=1000`, `now=1100`); rejects wrong secret, body changed by one byte, `now=1301`, `now=699`,
      `null`, header without `v1=`, `v1` of wrong length (no throw). With stubbed `fetch` + env:
      `createIntent('user_1')` posts to `https://api.wire.mn/v1/payment_intents` with Bearer,
      `Idempotency-Key`, body amount 19900 / MNT / `metadata.user_id`; `getIntent` throws on 500 and
      on a body without `status`; `createCheckoutUrl` throws when `APP_URL` is empty;
      `findChargeForIntent` returns null for `{ data: [] }`.
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS; lint + typecheck.

### Task 3: Payment records

**Files:** Create `src/lib/paymentRules.ts` (pure), `src/lib/payments.ts` (`server-only`).
Scratch `$S/paymentRules.test.ts`, `$S/payments-db.check.ts`.

**Consumes:** Tasks 0–2. **Produces (`payments.ts`):**
- `latestAccessUntil(userId: string): Promise<Date | null | undefined>` (undefined = could not read).
- `insertPending(intentId: string, userId: string): Promise<boolean>`.
- `finalizePayment(intent: WireIntent, chargeId: string | null): Promise<'paid' | 'already' | 'rejected' | 'missing'>`
  (throws on DB error). Sets `paid`, `paid_at = now()`, `charge_id`, then recomputes the chain with `buildChain`.
- `markClosed(intentId: string, status: 'failed' | 'canceled'): Promise<void>` (only from `pending`).
- `markRefunded(ref: { intentId: string } | { chargeId: string }, refundedMnt: number): Promise<'refunded' | 'already' | 'missing'>`
  (only from `paid`; recomputes the chain).
- `reconcilePayment(intentId: string): Promise<PaymentStatus | null>` — Wire `succeeded` → finalize (charge
  via `findChargeForIntent`); `canceled` → markClosed; never throws (`null` on error).
- `syncPayment(intentId: string): Promise<PaymentStatus | null>` — `reconcilePayment`, then if the row is
  `paid`: `getCharge(charge_id)` (or `findChargeForIntent`) and `amount_refunded > 0` → `markRefunded`.
- `openPaymentId(userId: string, now: Date): Promise<string | null>` (newest `pending`/`failed`, younger than 70 min).
- `paymentForUser(intentId: string, userId: string): Promise<{ status: PaymentStatus; accessUntil: Date | null } | null | undefined>`.
**Produces (`paymentRules.ts`):** `isTrustedSuccess(intent: WireIntent, row: { userId: string; amountMnt: number }): boolean`.

- [ ] **Step 1: failing tests** for `isTrustedSuccess`: true for the good intent; false for each single
      change (status `processing`, amount 19899, row amount 100, currency `USD`, other/missing
      `metadata.user_id`, `livemode: false`). **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS.
- [ ] **Step 5:** implement `payments.ts` (`finalizePayment` loads the row first: none → `missing`,
      `paid`/`refunded` → `already`, untrusted → `rejected` + `console.error`; then the locked transaction).
- [ ] **Step 6:** DB checks (`$S/payments-db.check.ts`):
  - `finalize twice extends once` (two finalizes via `Promise.all`) → one `paid`, one `already`, until ≈ now + 30d.
  - `two payments stack` → second row until ≈ now + 60d.
  - `refund first of two` → first `refunded`, second from = its own `paid_at`, `latestAccessUntil` ≈ second paid_at + 30d.
  - `refund only payment` → `latestAccessUntil` = null.
  - `failed row can still be paid`; `markRefunded` on a `pending` row → `missing`/unchanged;
    `openPaymentId` ignores a 71-minute-old row.
- [ ] **Step 7:** lint + typecheck.

### Task 4: Access check

**Files:** Create `src/lib/access.ts` (`server-only`), `src/components/AccessUnknown.tsx`.

- [ ] `getAccess(): Promise<Access>` wrapped in React `cache()`: `auth()` (no user → `free`);
      `currentUser()` in try/catch (fail → `isAdmin: null`); `latestAccessUntil`; `decideAccess`;
      if `free`: `openPaymentId` → `reconcilePayment` → read and decide again.
- [ ] `AccessUnknown`: panel, "Шалгаж чадсангүй. Дахин оролдоно уу.", link to `/menu`.
- [ ] lint + typecheck.

### Task 5: Webhook

**Files:** Create `src/app/api/webhooks/wire/route.ts`; modify `.env.example`.

- [ ] `POST`: `await req.text()` → `verifySignature` (missing secret or bad → 400) → `JSON.parse` in
      try + `WireEvent.safeParse` (fail → 400) → by `type`:
      `payment_intent.succeeded` → `getIntent(data.id)` + `finalizePayment(intent, data.charge ?? null)`;
      `payment_intent.payment_failed` → `markClosed(id, 'failed')`;
      `payment_intent.canceled` → `markClosed(id, 'canceled')`;
      `charge.refunded` → `markRefunded({ chargeId: data.charge }, data.refunded_total ?? 0)`; on
      `missing` → `getCharge(data.charge)` → `markRefunded({ intentId: charge.payment_intent }, …)`;
      anything else (incl. `endpoint.verification`) → 200. `missing`/`rejected` → `console.error`, 200.
      Our own failure (Wire or DB throws) → 500 so Wire retries.
- [ ] lint, typecheck, build. With `npm run dev` and a test secret: no header → 400; signed
      `endpoint.verification` → 200; signed garbage body → 400.

### Task 6: Lock simulation levels

**Files:** Modify `src/lib/levels.ts`, `src/app/simulation/_lib/mapData.ts`,
`src/app/simulation/_components/LevelTile.tsx`, `src/app/simulation/_features/LevelMapFeature.tsx`,
`src/app/simulation/[lesson]/_features/LessonFeature.tsx`, `src/app/simulation/[lesson]/_lib/levelActions.ts`,
`src/app/simulation/[lesson]/_components/LevelResult.tsx`. Scratch `$S/levels.test.ts`.

**Produces:**
- `isLevelUnlocked(level, passed, fullAccess: boolean)`: `position === 1` → true; `!fullAccess` → false;
  else previous passed.
- `canOpenLevel(level, passed, questionId: string | null, fullAccess: boolean)`: `?q=` only with `fullAccess`.
- `lockReason(level, passed, fullAccess): 'payment' | 'progress' | null`.
- `TileState = 'passed' | 'open' | 'locked-progress' | 'locked-pay'`; `buildChapters(passed, fullAccess)`;
  free user: every `position > 1` tile is `locked-pay` even if passed before; `done` counts
  `passed.has(level.number)`.
- `LevelPassResult` gains `nextLocked: boolean` (next level exists and `!fullAccess`).

- [ ] **Step 1: failing tests:** free + empty passed: `14.1` unlocked, `14.2` and the chapter's **last**
      level → `'payment'`; paid + empty: `14.2` → `'progress'`; paid + `14.1` passed: `14.2` unlocked;
      `canOpenLevel(<level>, ∅, <a question it teaches>, false) === false`, `true` with `fullAccess`;
      chapter 0: lesson 1 open, lesson 2 `locked-pay` for free; free user who passed `14.2` → `done === 1`.
- [ ] **Step 2:** FAIL. **Step 3:** implement `levels.ts` + `mapData.ts`. **Step 4:** PASS.
- [ ] **Step 5:** wire up: features call `getAccess()`; `unknown` → `<AccessUnknown />`; `lockReason`
      `payment` → `redirect('/pay')`, `progress` → chapter map. `recordLevelPass` `unknown` →
      `{ saved: false, nextLevelId: null, nextLocked: false, message: 'Шалгаж чадсангүй. Дахин оролдоно уу.' }`.
      `LevelTile` `locked-pay`: brand-yellow lock, `Link` to `/pay`, label `Түвшин N — төлбөртэй`.
      `LevelResult` with `nextLocked`: `Link` to `/pay`, `Дараагийн түвшин ${formatMnt(PRICE_MNT)}-өөр нээгдэнэ →`.
- [ ] **Step 6:** lint, typecheck, build; browser as a non-admin test account (gold locks from level 2
      to the end; `/simulation/14.3` and `?q=` → `/pay`; level 1 result shows the pay button) and as
      admin (unchanged); blank `DATABASE_URL` → AccessUnknown (restore after).

### Task 7: Lock the 800 tests

**Files:** Modify `src/app/tests/_features/TopicList.tsx`, `src/app/tests/_components/TopicRow.tsx`,
`src/app/tests/[topic]/page.tsx`, `src/app/tests/[topic]/_features/QuestionList.tsx`,
`src/app/tests/play/_features/TopicTest.tsx`; create `src/app/tests/_components/PaywallBanner.tsx`.

- [ ] `QuestionList`, `TopicTest`: `getAccess()` **before** touching questions; `free` → `redirect('/pay')`;
      `unknown` → `<AccessUnknown />`. Remove `generateStaticParams` (unknown topic still `notFound()`).
- [ ] `TopicList` (access part in `<Suspense>`): free → `PaywallBanner` (`800 тест — сард 19 900₮`,
      button `/pay`), `TopicRow isLocked` (lock icon, `href="/pay"`), the all-topics CTA → `/pay`.
- [ ] lint, typecheck, build; browser: free → every topic lands on `/pay`, `view-source:` has no
      question text; admin → unchanged.

### Task 8: Pay pages

**Files:** Create `src/app/pay/page.tsx`, `_features/PayFeature.tsx`, `_components/PriceCard.tsx`,
`_components/PayButton.tsx` (`'use client'`, `useFormStatus`), `_lib/startCheckout.ts` (`'use server'`),
`src/app/pay/done/page.tsx`, `done/_features/PayDoneFeature.tsx`, `done/_components/RefreshWhilePending.tsx`
(`'use client'`). Modify `src/proxy.ts` (add `'/pay(.*)'`).

- [ ] `startCheckout()`: `auth()`; admin → `redirect('/menu')`; `createIntent` → `insertPending`
      (false → stop) → `createCheckoutUrl`; failure → `console.error`, `redirect('/pay?error=1')`;
      success → `redirect(url)`. `redirect` stays **outside** `try`.
- [ ] `PayFeature`: free → `PriceCard` + `PayButton` (`Wire-ээр төлөх`); paid → `Эрх YYYY-MM-DD хүртэл`
      + `Сунгах (+30 хоног)`; admin → `Танд бүх зүйл нээлттэй`; unknown → `AccessUnknown`;
      `?error=1` → `Төлбөр эхлүүлж чадсангүй. Дахин оролдоно уу.`
- [ ] `PayDoneFeature`: `?payment=` matches `/^pi_[A-Za-z0-9_]+$/` else `notFound()`; `paymentForUser`
      `null` → `notFound()`, `undefined` → `AccessUnknown`; not `paid` → `reconcilePayment` once; render
      the spec's texts per status (incl. `refunded`). `RefreshWhilePending`: `router.refresh()` every
      3 s, stop after 2 min with the waiting text.
- [ ] lint, typecheck, build; browser: `/pay` as free / paid (scratch `paid` row, deleted after) /
      admin; `/pay/done?payment=pi_nope` → 404; another user's id → 404.

### Task 9: Offer placements + admin monitoring

**Files:** Create `src/components/game/NavActions.tsx` (server: `<Suspense fallback={null}><AccessChip /></Suspense>`
+ `<UserButton />`), `src/components/game/AccessChip.tsx`; modify the 5 `right={<UserButton />}` sites
→ `right={<NavActions />}`; `src/app/menu/_features/MenuFeature.tsx`. Admin: modify `src/app/admin/_lib/summary.ts`,
`loadAdminData.ts`, `_components/StatCards.tsx`, `TierBadge.tsx`, `TierTabs.tsx`, `UserTable.tsx`,
`_features/AdminDashboard.tsx`; create `_components/PaymentTable.tsx`, `_components/ViewTabs.tsx`,
`_components/RecheckButton.tsx` (`'use client'`), `_lib/recheckPayment.ts` (`'use server'`).
Split `summary.ts` if it passes 350 lines (`_lib/userStatus.ts`).

- [ ] **Chip + menu:** `AccessChip` = `navBadge(await getAccess(), new Date())` (premium → `Premium` →
      `/pay`; until → `YYYY-MM-DD хүртэл`, or `Сунгах` → `/pay` when `renew`). Menu line:
      `Бүлэг бүрийн эхний түвшин үнэгүй · бүгдийг сард 19 900₮.`
- [ ] **Admin data:** `AdminUser.isAdmin` from `publicMetadata.role`. `PaymentRow` gains `id`,
      `createdAt`, `accessFrom`, `refundedAt`, `refundedMnt`, `chargeId`.
      `type UserStatus = 'admin' | 'paid' | 'refunded' | 'expired' | 'free'` with the spec's order;
      `UserRow` gains `status`, `boughtAt` (latest `paid_at` of non-refunded paid rows), `accessUntil`,
      `daysLeft`, `timesPaid`, `totalPaidMnt`, `refundedMnt`.
      `AdminStats` = `signedUp, paid, free, expired, refunded, endingSoon (≤3 days), netRevenueMnt
      (paid minus refunded_mnt), refundedTotalMnt, newThisWeek`. Filters: `?view=users|payments`,
      `?status=` (users) and `?payment=` (payments), each parsed with zod, junk → all.
- [ ] **Scratch tests** for the status rules: admin with no payments → `admin`, counted nowhere else;
      active → `paid`; only payment refunded → `refunded`; paid then expired → `expired`; never paid
      → `free`; expired paid then later refunded one → `refunded`; `endingSoon` boundary at 3 days;
      `netRevenueMnt` subtracts refunds.
- [ ] **Re-check:** `recheckPayment(intentId)` server action: `requireAdmin()` first, zod id, then
      `syncPayment`; returns the new status label; `RecheckButton` shows it.
- [ ] lint, typecheck, build; browser: chip on menu/simulation/tests (free, paid, admin);
      `/admin` both views with scratch rows in each status (deleted after); a non-admin gets 404.

### Task 10: Go live (needs the domain)

- [ ] Host env: `WIRE_API_KEY`, `WIRE_WEBHOOK_SECRET`, `APP_URL` (never in git).
- [ ] Register the webhook once: `POST https://api.wire.mn/v1/webhook_endpoints` with an
      `Idempotency-Key` and `{"url":"<APP_URL>/api/webhooks/wire","enabled_events":["payment_intent.succeeded","payment_intent.payment_failed","payment_intent.canceled","charge.refunded"]}`.
      Save the returned `whsec_…` (shown once) as `WIRE_WEBHOOK_SECRET`; verify the endpoint in the
      Wire dashboard (status `enabled`). If the domain changes later, update the endpoint URL and `APP_URL`.
- [ ] Real check with a **non-admin** account: pay 19 900₮ → "Нээгдлээ" → level 14.2 and `/tests`
      open → `/admin` shows Төлсөн, revenue 19 900₮ → refund it in the Wire dashboard → after the
      webhook (or "Wire-ээс шалгах") the user is Буцаасан and level 14.2 is locked again.
- [ ] Production Clerk: mark the 4 teammates `{"role":"admin"}` again.
- [ ] Final: `npm run lint && npm run typecheck && npm run build`, then squash everything into one commit.
