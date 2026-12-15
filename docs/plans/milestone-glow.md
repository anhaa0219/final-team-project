# Milestone glow card — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task.

**Goal:** turn the `/menu` progress line ("7 / 20 түвшин · 35%") into a bigger card with a slowly
rotating glowing border, large gradient numbers and a thick glowing bar.

**Architecture:** CSS only. A `.milestone-glow` class in `globals.css` draws the border with an
animated `conic-gradient` (registered `@property --milestone-angle`) and an outer `box-shadow`.
`ProgressCount` stays an async Server Component; only its markup changes.

**Tech stack:** Next.js 16 Server Component, Tailwind 4 (`@theme` tokens `brand`, `brand-hot`, `ink`).

**Spec:** `docs/design/milestone-glow.md`

## Global constraints

- No `backdrop-blur` (the 3D city renders behind the card; see `src/lib/ui.ts`).
- No new npm packages. No `'use client'`. Files stay ≤ 150 lines.
- Data logic unchanged: `passedCount`, `getPassedLessons`, `TOTAL_LEVELS`.
- `prefers-reduced-motion: reduce` → no rotation, no pulse, no shine.

## Review focus

- 0 / 20 (new user): the card and the empty bar track are still clearly visible.
- 20 / 20: the bar is full and its glow doesn't spill outside the card.
- 390 px wide phone: the card fits the screen and doesn't overlap `SceneClock` in the footer.
- Reduced motion on: border and bar are static but still glowing.
- Signed-out (`userId` null): still renders nothing, as before.

---

### Task 1: Glowing milestone card

**Files:**

- Modify: `src/app/globals.css` (append the `.milestone-glow` rules and keyframes)
- Modify: `src/app/menu/_components/ProgressCount.tsx` (markup only)

**Interfaces:** `ProgressCount()` keeps its signature: `async function ProgressCount(): Promise<JSX | null>`.

- [ ] **Step 1: CSS.** In `globals.css` add `@property --milestone-angle` (`<angle>`, initial `0deg`),
      `@keyframes milestone-spin` (`--milestone-angle` 0 → 360deg, ~6 s linear infinite),
      `@keyframes milestone-pulse` (outer glow opacity ~0.55 ↔ 1, ~3 s), and `.milestone-glow`:
      a 1.5 px border painted with `conic-gradient(from var(--milestone-angle), brand, brand-hot,
transparent, brand)` through a padding-box/border-box double background, and an outer glow
      `0 0 24px rgba(255,196,0,.35), 0 0 60px rgba(255,138,0,.18)`. Inside the existing
      reduced-motion media query, turn both animations off.
- [ ] **Step 2: Markup.** In `ProgressCount.tsx`: wrapper `milestone-glow rounded-3xl bg-ink/85
px-5 py-4 w-full max-w-sm`. Row 1: small label `АХИЦ` (`text-[11px] uppercase tracking-[0.3em]
text-brand`) and `{percent}%` on the right (`font-display text-xl font-black`). Row 2:
      `{done} / {TOTAL_LEVELS}` in `font-display text-4xl sm:text-5xl font-black` with `GRADIENT_TEXT`,
      then `түвшин` in `text-white/60`. Row 3: bar track `h-2.5 rounded-full bg-white/10`, fill
      `brand-shine` + `ACCENT_GRADIENT` + `shadow-[0_0_16px_rgba(255,196,0,0.6)]`, width
      `{percent}%`. Add `role="progressbar"` with `aria-valuenow`, `aria-valuemin=0`,
      `aria-valuemax={TOTAL_LEVELS}` and an `aria-label` "Түвшний ахиц".
- [ ] **Step 3: Gate.** Run `npm run lint && npm run typecheck && npm test && npm run build`.
      Expected: all pass, no new warnings.
- [ ] **Step 4: Look at it.** `npm run dev`, open `/menu` signed in at desktop width and at 390×844.
      Check every line in Review focus (use DevTools → Rendering → "prefers-reduced-motion: reduce").
      Take a screenshot for the PR (saved outside the repo).
- [ ] **Step 5: Commit** `feat: glowing milestone card on the menu` with both docs and both files.
      Push `feat/milestone-glow` and open a PR to `main` with the screenshot.
