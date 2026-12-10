# Mongolian Street and Traffic Officer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chapter levels look like an Ulaanbaatar street (textures, MNS markings, signs, Mongolian
lights with countdowns, a city) and a traffic officer who directs junctions, with chapter 7's 4 levels.

**Architecture:** Visual tasks (1–4) add pure placement helpers in `[lesson]/_lib/map/` (unit-tested)
and R3F components that draw them; they never touch `judge/` or `traffic/`. Task 5 adds officer state
to the traffic world, an `officerSays` table, traffic that obeys it and an `officerSignal` rule.
Task 6 draws the officer and adds chapter 7. The 15 ghost-driven levels guard the logic throughout.

**Tech Stack:** Next.js 16, React 19, React Three Fiber, three.js, vitest 4, zod 4.

**Spec:** `docs/design/mongolian-street.md` (builds on `docs/design/simulation-chapters.md`).

`[lesson]` = `src/app/simulation/[lesson]`. Branches stack on `feat/chapter-map`, one per task.

## Global Constraints

- AGENTS.md: files ≤ 350 lines, PR < 300 changed lines, no `any`, only `console.error`, `@/` imports,
  one component per file, thin pages; `npm run lint && npm run typecheck && npm run build` before done.
- `npm test` (all 15 existing ghost levels: careful passes, flaw fails with its reason) stays green
  after every task. Tasks 1–4 change no file under `[lesson]/_lib/judge/` or `[lesson]/_lib/traffic/`.
- Existing reason strings unchanged. New reason, exact: `Зохицуулагчийн дохиог зөрчлөө.`
- Reuse, do not copy: `useSurface` (`@/components/scene/useSurface`), `buildBuildings`,
  `useCityMaterials`, `buildTrees`, `buildLamps` (`@/components/backdrop/city/*`), `makeSign`,
  `makeOfficer` (`@/lib/scene/*`). Those folders belong to teammates: import only, except the one
  export added to `src/lib/scene/officer.ts` in Task 6 (its owner reviews that PR).
- Sign ids: crosswalk sign is `crosswalk` (INFO_SIGNS), give way `giveWay`, main road `mainRoad`.
- `Movement.from` is a **travel** direction ('n' = driving north, arriving on the south arm).
  `OfficerPhase.facing` is the compass direction his chest points to. Arm of a travel dir = `opposite(dir)`.

## Review Focus

1. Officer changes pose while the player is already past the stop line → no fail (judged only at the
   crossing moment). Test in Task 5.
2. Countdown at a phase boundary → never shows 0 or a negative number (min 1). Test in Task 2.
3. Retry → a fresh world restarts the officer's phases from the first. Test in Task 5.
4. Buildings, trees or lamps standing on a sign or light post, or on a crosswalk → never (≥ 2 m clear).
   Test in Task 4.
5. A level with an officer junction but no `light` → no light posts drawn and no `redLight` fail.
   Test in Task 5 (rule) and Task 6 (posts helper).

---

### Task 1: Road surface and paint

**Files:** Create `[lesson]/_lib/map/kerbs.ts`, `[lesson]/_lib/map/arrows.ts`; modify
`[lesson]/_lib/map/markings.ts`, `_components/MapGround.tsx`, `_components/MapMarkings.tsx`;
test `[lesson]/_lib/map/scenery.test.ts`.

**Interfaces — Produces:**
- `kerbSegments(map: RoadMap): { x1: number; z1: number; x2: number; z2: number }[]` — asphalt edges not shared with another asphalt rect.
- `laneArrows(map: RoadMap): { x: number; z: number; heading: number; turns: Turn[] }[]` — one per lane, 12 m before each stop line.
- `yieldTeeth(map: RoadMap): MarkRect[]` (kind `'teeth'`, add to `MarkRect['kind']`) — on approaches whose cross tile has a `giveWay` sign for that travel dir, just before the stop line.

- [ ] **Step 1: failing tests** in `scenery.test.ts`:
  - `kerbs edge the asphalt`: for every segment midpoint, the point 0.3 m outward is `!onAsphalt(map, x, z, 0)` and 0.3 m inward is `onAsphalt`; for `plus(2,{control:'light'})` no segment lies within 0.2 m of any `routePath(map, {at:[0,0],dir:'n'}).points` point.
  - `lane arrows follow the lane rule`: `plus(2,{control:'light', lanes:2})`, approach travelling 'n': lane 0 → `['straight','right']`, lane 1 → `['left','straight']`; `plus(2,{control:'none'})` single lane → `['left','straight','right']`; every arrow is on asphalt.
  - `give-way teeth only where the sign is`: chapter 14.2 tiles (`CHAPTER_14[1].tiles`) → teeth only on 'n' and 's' travel approaches, none on 'e'/'w'.
- [ ] **Step 2:** `npx vitest run scenery` → FAIL (missing exports).
- [ ] **Step 3:** implement. Arrow turns: single lane = all turns with an exit arm; else lane 0 = straight+right, lane `lanes−1` = left+straight, middle = straight (matches `laneForTurn`). `MapGround`: asphalt with `useSurface('asphalt', w/8, d/8)`, pavement `useSurface('pavement', …)`, grass `useSurface('grass', …)`, kerbs as 0.15 m × 0.25 m grey boxes. `MapMarkings`: arrows as one instanced plane per turn-set with a canvas-drawn white arrow texture; teeth as white triangles.
- [ ] **Step 4:** `npx vitest run scenery` → PASS; `npm test`, lint, typecheck, build → pass.
- [ ] **Step 5:** commit `feat: textured road, kerbs and MNS lane arrows`.

### Task 2: Mongolian traffic lights with countdown

**Files:** modify `[lesson]/_lib/traffic/lights.ts` (add one export only), `[lesson]/_lib/map/props.ts`,
`_components/JunctionLights.tsx`; create `_components/LightHead.tsx`, `_components/PedestrianLights.tsx`;
test `[lesson]/_lib/traffic/traffic.test.ts`, `scenery.test.ts`.

**Interfaces — Produces:**
- `lightRemaining(def: LightDef, dir: Dir, time: number): number` — whole seconds left in the current phase, `Math.max(1, Math.ceil(…))`.
- `lightPosts(map)` now returns `LightPost & { near: boolean }`: per approach one near post (right kerb at the stop line) and one far post (far right corner across the box, facing the same traffic).
- `walkerPosts(map): { crosswalkId: string; axis: Axis; x: number; z: number; face: Face }[]` — both ends of every junction crosswalk, on the pavement.

- [ ] **Step 1: failing tests**: `lightRemaining({greenS:25, offsetS:0}, 'n', 0)` → 25; `(…, 'n', 24.2)` → 1; `(…, 'n', 25)` → 3 (yellow); `(…, 'e', 0)` → 29; `(…, 'n', 28.99)` → 1 (never 0). `lightPosts(plus(2,{control:'light'}))` has 8 posts, 4 near + 4 far, all `!onAsphalt(…, 0)`. `walkerPosts` of a light junction with crosswalks → 8, all off asphalt.
- [ ] **Step 2:** FAIL. **Step 3:** implement; `LightHead`: black housing, three visored lamps, back plate, a canvas countdown (2 digits, colour of the lit lamp) redrawn only when the integer changes; `PedestrianLights`: red standing / green walking figure + countdown from `walkersMayCross` / `lightRemaining`.
- [ ] **Step 4:** PASS + `npm test`, lint, typecheck, build. **Step 5:** commit `feat: Mongolian traffic lights with countdowns`.

### Task 3: Signs by the MNS rules

**Files:** modify `[lesson]/_lib/map/props.ts`, `_components/MapSigns.tsx`; test `scenery.test.ts`.

**Interfaces — Produces:** `signSpots(map)` also returns a `crosswalk` sign at both approaches of every
crosswalk (right pavement, 1 m before the zebra, facing that traffic); every spot keeps ≥ 1.5 m from
every `lightPosts` post.

- [ ] **Step 1: failing tests**: `CHAPTER_15[0]` map → exactly 2 `crosswalk` spots, one with face `'south'` (read by 'n' traffic), both off asphalt; `CHAPTER_14[1]` map → the `giveWay` spot read by 'n' traffic has `x > 0`; no spot within 1.5 m of a light post for `CHAPTER_14[2]`.
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS + checks. **Step 5:** commit `feat: crosswalk signs and MNS sign placement`.

### Task 4: City around the level

**Files:** create `[lesson]/_lib/map/cityLots.ts`, `_components/LevelCity.tsx`; delete
`[lesson]/_lib/map/blocks.ts`, `_components/CityBlocks.tsx`; modify `_components/LevelScene.tsx`;
test `scenery.test.ts` (replace the `cityBlocks` block).

**Interfaces — Produces:**
- `cityLots(map: RoadMap, seed: number): UbBuilding[]` — rings as `[x*10, -z*10, …]` decimetres (so `toLocal(p, 0)` gives world x/z); apartments h 150–270 dm, shops h 70–100 dm, `b` 0, `st` in `0..STYLE_COUNT−1`, `c` a hex colour number.
- `streetTrees(map, seed): Spot[]`, `streetLamps(map): Spot[]` (`Spot` from `cityPlan`).

- [ ] **Step 1: failing tests**: every lot corner and centre `!onAsphalt(map, …, 4)`; no lot, tree or lamp within 2 m of any `signSpots`/`lightPosts`/`walkerPosts` point or within 3 m of a crosswalk; trees and lamps 1.5–4 m from asphalt; same seed → equal output, > 10 lots for a `plus` map.
- [ ] **Step 2:** FAIL. **Step 3:** implement; `LevelCity` renders `buildBuildings(lots, 0)` with `useCityMaterials()` (facades, shops, roofs), `buildTrees`, `buildLamps`, same materials as the home page.
- [ ] **Step 4:** PASS + checks. **Step 5:** commit `feat: Ulaanbaatar-style city around the levels`.

### Task 5: Officer rules

**Files:** modify `src/lib/simLevels/types.ts`, `[lesson]/_lib/traffic/world.ts`, `traffic/driver.ts`,
`traffic/priority.ts`, `[lesson]/_lib/judge/priority.ts`, `judge/index.ts`, `[lesson]/_lib/levelCourse.ts`;
create `[lesson]/_lib/traffic/officer.ts`; test `[lesson]/_lib/traffic/officer.test.ts`, `judge/rules.test.ts`.

**Interfaces — Produces:**
- types: `CrossTile.control` adds `'officer'`; `CrossTile.officer?: OfficerPhase[]`;
  `OfficerPhase = { pose: OfficerPose; facing: Dir; seconds?: number; untilPlayerM?: number }`
  (`OfficerPose` from `@/lib/questions/types`); `RuleId` adds `'officerSignal'`; `GhostFlaw` adds
  `'ignoreOfficer' | 'followsLight'`; `DriverStyle` adds `obeysOfficer: boolean` (default true).
- `officerSays(pose: OfficerPose, facing: Dir, travel: Dir, turn: Turn): 'go' | 'stop' | 'amber'` — the design's table; `sides` and `down` equal; `point` = `stop`.
- `OfficerState = { index: number; since: number; canStop: boolean }`; `World.officers: Map<string, OfficerState>` (key `crossIdOf`); `stepOfficers(world)` advances a phase when `seconds` elapsed or the player's front ≥ `untilPlayerM`; the last phase holds. On switching to `up`, `canStop` = player's stopping distance `v²/(2·4)` < distance from front to that junction's `stopM`.
- `officerAt(world, crossId): OfficerPhase | null`.
- Rule `officerSignal`: front crosses `stopM` of an officer crossing while `officerSays` is `stop`, or `amber` with `canStop` → `Зохицуулагчийн дохиог зөрчлөө.` `redLight` skips officer crossings. `yieldsTo` treats `'officer'` as `'light'`; `mustYield` ignores agents the officer stops.
- Walkers at an officer junction cross a road only while the officer says `stop` for both travel
  directions along it (`walkersMayCross` gains the world's officer for officer crosswalks).

- [ ] **Step 1: failing tests** (`officer.test.ts`), facing `'s'`:
  - `forward`: travel `'w'` (his left) left/straight/right → go; travel `'n'` (chest) right → go, straight → stop; travel `'e'` (his right) → stop; travel `'s'` (back) → stop.
  - `sides`: travel `'w'` and `'e'` straight/right → go, left → stop; `'n'`, `'s'` → stop. `up` → amber for every case.
  - phases: `[{pose:'forward',facing:'s',seconds:5},{pose:'sides',facing:'s'}]` → index 1 after 5 s, then holds; `untilPlayerM` switches when the player passes it.
  - traffic: a car travelling `'n'` toward a `forward`/`'s'` officer stops ≤ 0.5 m before the stop line; after the phase becomes `sides` with facing `'e'` it drives through.
  - retry: two `createWorld(level)` calls → independent officer states starting at index 0.
  - walker on the east-arm crosswalk of an officer junction waits while `'e'`/`'w'` traffic may go, walks once both are `stop`.
  In `rules.test.ts`: crossing on `stop` fails with the exact reason; on `go` passes; officer tile with a red `light` but officer `go` → no `redLight`; phase turns `stop` after the front crossed → no fail; `amber` with `canStop:false` → no fail.
- [ ] **Step 2:** `npx vitest run officer rules` → FAIL. **Step 3:** implement. **Step 4:** PASS + `npm test` (15 ghost levels still green), lint, typecheck.
- [ ] **Step 5:** commit `feat: traffic officer directs junctions`.

### Task 6: Officer in 3D and chapter 7

**Files:** modify `src/lib/scene/officer.ts` (export `OFFICER_POSES` only), `[lesson]/_lib/ghost.ts`,
`[lesson]/_lib/map/props.ts`, `_components/LevelScene.tsx`, `src/lib/simLevels/index.ts`,
`src/lib/levels.test.ts`; create `_components/OfficerFigure.tsx`, `src/lib/simLevels/chapter07.ts`.

**Interfaces:** `lightPosts(map, hasLight: boolean)` — officer tiles get posts only when `hasLight`.
Ghost: `ignoreOfficer` → `obeysOfficer:false`; `followsLight` → `obeysOfficer:false`, driver then obeys
`level.light` at officer tiles. Levels 7.1–7.4 exactly as the design's table; each `rules` includes
`'officerSignal'`; `law.clause: null`.

- [ ] **Step 1: failing tests**: `levels.test.ts`: chapter 7 ids `['7.1','7.2','7.3','7.4']`, `TOTAL_LEVELS` 24; `ghost.test.ts` covers 7.x automatically (careful passes, flaw fails with `Зохицуулагчийн дохиог зөрчлөө.`); `lightPosts(map of 7.1, false)` → `[]`.
- [ ] **Step 2:** FAIL. **Step 3:** implement; `OfficerFigure` builds `makeOfficer`, each frame reads `officerAt` and eases arm rotations toward `OFFICER_POSES[pose]` over 0.6 s and turns the body to `facing`; tune phase `seconds`/`untilPlayerM` with a scratch scan test (deleted after), never the rule thresholds.
- [ ] **Step 4:** PASS + `npm test`, lint, typecheck, build; drive 7.1 and 14.3 in the browser if one is connected (else ledger it).
- [ ] **Step 5:** commit `feat: chapter 7 — reading the traffic officer`.
