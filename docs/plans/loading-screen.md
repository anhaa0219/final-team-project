# Loading screen — plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan.

**Goal:** cover each 3D scene with a branded loading screen (real percent, stage text) until its assets
are loaded and a few frames are drawn.

**Architecture:** a pure state machine (`loadState.ts`) decides when loading is done from drei's
`useProgress` store (three.js loading manager) plus elapsed time and frame count. A client
`SceneLoader` drives it with `requestAnimationFrame` and renders the shared `LoadingScreen` look,
fading out when done. Mounted once in each canvas wrapper.

**Tech stack:** React 19 client component, `@react-three/drei` `useProgress` (zustand store), Tailwind 4.

**Spec:** `docs/design/loading-screen.md`

## Global constraints

- Done = loads started and quiet (`active === false`) for **800 ms** and **3 frames** drawn since;
  or nothing queued after **1500 ms**; or **20 s** max. Once done, never shows again on that mount.
- Percent is local to this mount (`(loaded − baseline) / (total − baseline)`, baseline = `loaded` at mount), never goes backwards, capped at 99 until done.
- Stage text: < 40 % "Машин бэлдэж байна…", < 85 % "Хот байгуулж байна…", else "Бараг бэлэн…".
- No `*.test.ts` in the repo (owner's rule): logic is checked by a scratch test outside the repo.
- Reduced motion: no glow pulse, no fade animation.

## Review focus

- Client navigation back to `/menu` (assets already in memory, nothing new loads): overlay leaves after ~1.5 s, not 20 s.
- A second loading wave (city textures after models): overlay stays up between waves.
- A failing asset (404): overlay leaves at 20 s at the latest and the scene still shows.
- Percent with the global store already at 43/43 from a previous page: starts at 0, not 100.
- Overlay doesn't block the page once hidden (no invisible layer eating clicks).

---

### Task 1: Loading screen

**Files:** create `src/components/loading/loadState.ts`, `src/components/loading/SceneLoader.tsx`;
modify `src/components/LoadingScreen.tsx`, `src/components/backdrop/DrivingBackdrop.tsx`,
`src/app/simulation/[lesson]/_components/DriveCanvas.tsx`.

**Interfaces (`loadState.ts`, pure):**

- `type LoadInput = { now: number; active: boolean; loaded: number; total: number }`
- `type LoadState = { startedAt: number; baseline: number; sawWork: boolean; quietSince: number | null; framesQuiet: number; percent: number; done: boolean }`
- `startLoad(input: LoadInput): LoadState`
- `stepLoad(state: LoadState, input: LoadInput): LoadState` — call once per animation frame
- `stageText(percent: number): string`

`LoadingScreen({ percent?: number; message?: string; hidden?: boolean })` — no percent = moving
(indeterminate) bar, used as the server Suspense fallback too.

- [ ] Scratch test outside the repo for `stepLoad` covering every Review-focus line; see it fail, implement, see it pass; delete it.
- [ ] `SceneLoader`: subscribe via `useProgress.getState()` in a rAF loop; render `LoadingScreen` fixed
      `inset-0 z-50`; when done fade 500 ms then unmount.
- [ ] Mount `<SceneLoader />` in `DrivingBackdrop` and `DriveCanvas`.
- [ ] Gate: `npm run lint && npm run typecheck && npm run build`. Browser: `/menu` first load, reload, navigate away and back; a lesson.
- [ ] Fold into `Ankh`'s single commit, push with `--force-with-lease`.
