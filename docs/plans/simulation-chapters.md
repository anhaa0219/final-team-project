# Simulation chapters — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A tile-built road world with rule-following traffic, a rule library and data-defined
levels, shipping chapters 10, 11, 14 and 15 (15 levels) on a 25-chapter map.

**Architecture:** Levels are data (`src/lib/simLevels/`): road tiles on a 40 m grid, the player's
route, other road users, enabled rules. `[lesson]/_lib/map` turns tiles into a lane graph;
`_lib/traffic` moves lights, cars (car-following + priority) and pedestrians; `_lib/rules` judges
the player; `levelCourse` joins them into the existing `Course`. A kinematic ghost driver (the same
traffic driver code) must pass every level and must fail it when given the level's flaw.

**Tech Stack:** Next.js 16, React 19, React Three Fiber, three.js, zod, vitest.

**Spec:** `docs/design/simulation-chapters.md`

## Global Constraints

- All AGENTS.md rules: 350 lines per file, no `any`, only `console.error`, thin `page.tsx`, `@/`
  imports, zod on the server, one component per file, no scratch files in the repo.
- Base: branch `refactor/drive-course` (vitest + `Course`/`useDrive` refactor). One branch + PR per
  task, stacked. Branches `feat/answer-fork`, `feat/situation-drive`, `feat/simulation-map`,
  `feat/drive-it-link` are abandoned (never pushed).
- Coordinates: x right, heading 0 faces −z, positive heading turns right; mesh `rotation.y = −heading`.
  Cell `[col, row]` centre = `(col * TILE, −row * TILE)`; dir `n` = heading 0, `e` = π/2, `s` = π,
  `w` = −π/2.
- `TILE = 40` m, `LANE_WIDTH = 3.5` m (existing), right-hand traffic, lane 0 = rightmost.
- Progress: intro lessons 1–5 unchanged; level `c.n` saved as `c * 1000 + n`. No schema change.
- No new npm dependencies. User-facing text in Mongolian Cyrillic; reason strings exactly as below.
- ЗХД clause numbers are checked against legalinfo.mn; if a clause cannot be confirmed, show the
  chapter title without a number (never a guessed number).

Reason strings (exact):

| Rule | Reason |
| --- | --- |
| collision | `${name} мөргөлөө.` (`Машиныг`, `Явган хүнийг`) |
| offRoad | `Зорчих хэсгээс гарлаа.` |
| speeding | `Хурд хэтрүүллээ: ${limit} км/ц.` |
| keepRight | `Эсрэг урсгалын эгнээнд орлоо.` |
| route | `Буруу тийш эргэлээ.` |
| timeout | `Хугацаа дууслаа.` |
| redLight | `Улаан гэрлээр гарлаа.` |
| yieldPedestrian | `Явган зорчигчид зам тавьсангүй.` |
| yieldVehicle | `Давуу эрхтэй тээврийн хэрэгсэлд зам тавьсангүй.` |
| followDistance | `Урд машинаас хэт ойртлоо.` |
| laneForTurn | `Эргэх эгнээнээс эргэсэнгүй.` |
| signal | `Эргэх, эгнээ солихоос өмнө дохио асаасангүй.` |
| rightLane | `Баруун эгнээ чөлөөтэй байхад зүүн эгнээгээр явлаа.` |
| pass | `Зөв жолоодлоо!` |

Phase 1 scope notes: level 14.4 (roundabout) waits for the roundabout piece in Phase 2, so chapter
14 ships 3 levels here (15 levels in all, 20 with the intro). The T key (warning triangle) arrives
with chapters 22 and 24 in Phase 3.

## Review Focus

1. Player stops (or stalls) on a lane or inside a junction: cars behind wait, never ram them → T3 test.
2. Player waits behind the stop line on red, then goes on green: no redLight fail → T4 test.
3. Pedestrian has already passed the player's half of the road: player may go → T4 test.
4. Turn signal left on after the turn completes: it cancels itself, like a real stalk → T1 test.
5. Retry builds a fresh world: lights, cars and walkers restart → T4 test.

---

### Task 1: Verdict course, cabin controls, HUD lamps

**Files:**
- Modify: `src/app/simulation/[lesson]/_lib/course.ts`, `_lib/session.ts`, `_lib/scenarioCourse.ts`,
  `_lib/session.test.ts`, `_lib/hudStore.ts`, `_hooks/useDrivingInput.ts`, `_hooks/useDrive.ts`,
  `_components/PlayerCar.tsx`, `_components/Hud.tsx`
- Create: `_lib/cabin.ts`, `_lib/cabin.test.ts`, `_components/CabinLamps.tsx`

**Interfaces:**
- Produces:
  - `type Cabin = { signal: 'left' | 'right' | null; hazard: boolean; lights: 'off' | 'low' | 'high'; belt: boolean; signalOnSince: number | null; turnStartHeading: number | null }`
  - `const START_CABIN: Cabin` (all off, `belt: false`)
  - `type CabinKey = 'signalLeft' | 'signalRight' | 'hazard' | 'lights' | 'belt'`
  - `pressCabin(cabin: Cabin, key: CabinKey, time: number, heading: number): Cabin`
  - `followCabin(cabin: Cabin, heading: number): Cabin` — self-cancel
  - `type Verdict = { status: 'driving' | 'passed' | 'failed'; reason: string; clause?: string }`
  - `type Course = { start: { x: number; z: number; heading: number }; step: (car: VehicleState, cabin: Cabin, time: number, dt: number) => Verdict; light: (time: number) => LightPhase }`
  - `Session.cabin: Cabin`; `InputReader.consumeCabinKeys(): CabinKey[]`
  - `HudSnapshot.cabin: Cabin`

- [ ] **Step 1: Write the failing tests** (`cabin.test.ts`)

```ts
it('pressing the same signal twice turns it off', () => {
  const on = pressCabin(START_CABIN, 'signalLeft', 2, 0);
  expect(on).toMatchObject({ signal: 'left', signalOnSince: 2 });
  expect(pressCabin(on, 'signalLeft', 3, 0).signal).toBeNull();
});
it('the signal cancels itself once a turn of over 60° straightens out', () => {
  let cabin = pressCabin(START_CABIN, 'signalRight', 0, 0);
  cabin = followCabin(cabin, 1.2); // turning
  expect(cabin.signal).toBe('right');
  cabin = followCabin(cabin, Math.PI / 2); // settled on the new road
  expect(cabin.signal).toBeNull();
});
it('a lane change (under 60°) keeps the signal until pressed again', () => {
  const cabin = followCabin(pressCabin(START_CABIN, 'signalLeft', 0, 0), -0.2);
  expect(cabin.signal).toBe('left');
});
it('lights cycle off → low → high → off; belt and hazard toggle', () => {
  const low = pressCabin(START_CABIN, 'lights', 0, 0);
  expect([low.lights, pressCabin(low, 'lights', 0, 0).lights]).toEqual(['low', 'high']);
  expect(pressCabin(START_CABIN, 'belt', 0, 0).belt).toBe(true);
});
```

Self-cancel: remember `turnStartHeading` when the signal turns on; cancel when the heading has
moved more than 60° from it and the steering is settled (heading change since last call < 0.01 rad).

- [ ] **Step 2:** `npx vitest run cabin` → FAIL (module missing).
- [ ] **Step 3:** Implement `cabin.ts`. Change `Course` to the `step`/`Verdict` form above;
  `scenarioCourse` keeps the old `RuleMemo` in a closure and maps it to a `Verdict`; `light(time)`
  reads that closure memo. `advanceSession` applies `followCabin` each step and calls
  `course.step(car, cabin, time, STEP)`. Keys (no repeat): Q `signalLeft`, E `signalRight`,
  H `hazard`, L `lights`, B `belt`; `PlayerCar` applies `consumeCabinKeys()` with `pressCabin`.
  `CabinLamps` shows ◀ ▶ (blinking 1.5 Hz), ⚠, low/high beam and belt icons in the right HUD panel.
- [ ] **Step 4:** `npm test` → all pass (session tests updated to read `session.memo` → verdict).
- [ ] **Step 5:** lint, typecheck, build; commit `feat: cabin controls and verdict-based courses`.

### Task 2: Road map from tiles

**Files:**
- Create: `src/lib/simLevels/types.ts`, `src/app/simulation/[lesson]/_lib/map/geometry.ts`,
  `map/buildMap.ts`, `map/route.ts`, `map/surface.ts`, `map/map.test.ts`

**Interfaces:**
- Produces (`src/lib/simLevels/types.ts`):
  - `type Dir = 'n' | 'e' | 's' | 'w'`; `type Cell = [col: number, row: number]`; `type Turn = 'left' | 'straight' | 'right'`
  - `type Tile = { kind: 'road'; at: Cell; axis: 'ns' | 'ew'; lanes?: 1 | 2; crosswalk?: boolean; limitKmh?: number; signs?: TileSign[] } | { kind: 'cross'; at: Cell; control: 'none' | 'light' | 'main'; mainAxis?: 'ns' | 'ew'; lanes?: 1 | 2; crosswalks?: boolean }`
  - `type TileSign = { type: SignType; dir: Dir }` (stands on the right of traffic going `dir`)
  - `type RouteDef = { at: Cell; dir: Dir; lane?: number; turns?: Turn[]; laneChange?: { afterM: number; lane: number } }`
  - All level types live in this file from this task on (pure types, used by Tasks 3–5):
    `TrafficDef`, `WalkerDef`, `LightDef` (shapes in Task 3), `RuleId`, `GhostFlaw`, `SimLevel`
    (shapes in Task 4).
- Produces (map):
  - `TILE = 40`; `DIR_HEADING: Record<Dir, number>`; `turnTo(dir: Dir, turn: Turn): Dir`
  - `type Lane = { id: string; dir: Dir; index: number; points: { x: number; z: number }[]; limitKmh: number }`
  - `type Movement = { crossId: string; from: Dir; turn: Turn }`
  - `type Connector = Movement & { id: string; fromLane: number; toLane: number; points: {x:number;z:number}[] }`
  - `type StopLine = { crossId: string; dir: Dir; x: number; z: number }` (centre of the line across the approach)
  - `type Crosswalk = { id: string; x: number; z: number; axis: 'ns' | 'ew'; halfLength: number; depth: 4 }` (`axis` = direction pedestrians walk)
  - `type RoadMap = { tiles: Tile[]; lanes: Lane[]; connectors: Connector[]; stopLines: StopLine[]; crosswalks: Crosswalk[]; asphalt: Rect[] }`, `type Rect = { minX; maxX; minZ; maxZ }`
  - `buildMap(tiles: Tile[], defaultLimitKmh: number): RoadMap`
  - `type RoutePath = { points: {x:number;z:number}[]; cumulative: number[]; length: number; crossings: { movement: Movement; startM: number; endM: number }[] }`
  - `routePath(map: RoadMap, route: RouteDef): RoutePath`
  - `onAsphalt(map: RoadMap, x: number, z: number, margin: number): boolean`
  - `laneAt(map: RoadMap, x: number, z: number): { dir: Dir; index: number; lanes: number } | null` (null inside a junction box)
  - `limitAt(map: RoadMap, x: number, z: number): number`

Geometry: a road tile spans its whole cell; half width `lanes * LANE_WIDTH`. A cross tile has a box
of half size `lanes * LANE_WIDTH + 1` and an arm to the cell edge only towards neighbours that hold a
tile (missing neighbour = T junction). With `crosswalks`, each arm has a 4 m crosswalk starting at
the box edge and the stop line 1 m before it; without, the stop line is 1 m before the box. Lane
centre offset from the road axis, to the right of travel: `(lanes − 0.5 − index) * LANE_WIDTH`.
Connectors: straight keeps the lane index; left goes from any lane to the leftmost exit lane, right
to lane 0; turn shapes are quadratic curves with the control point where the two lane lines meet.
A road tile with `crosswalk` gets one in its middle.

- [ ] **Step 1: Write the failing tests** (`map.test.ts`), on a plus-shaped map: cross at `[0,1]`,
  roads at `[0,0]`, `[0,2]`, `[-1,1]`, `[1,1]`, all `lanes: 1`.

```ts
it('puts the northbound lane right of the road axis', () => {
  const lane = map.lanes.find((l) => l.dir === 'n')!;
  expect(lane.points[0].x).toBeCloseTo(1.75);
});
it('builds 12 connectors at a four-way junction and 6 at a T', () => {
  expect(map.connectors).toHaveLength(12);
  expect(buildMap(tiles.filter((t) => String(t.at) !== '1,1'), 60).connectors).toHaveLength(6);
});
it('routes a left turn and records the movement', () => {
  const path = routePath(map, { at: [0, 0], dir: 'n', turns: ['left'] });
  expect(path.crossings[0].movement).toMatchObject({ from: 'n', turn: 'left' });
  expect(path.points.at(-1)!.x).toBeLessThan(-TILE); // ends heading west
});
it('knows asphalt, lanes and the junction box', () => {
  expect(onAsphalt(map, 1.75, -10, 0)).toBe(true);
  expect(onAsphalt(map, 12, -10, 0.5)).toBe(false);
  expect(laneAt(map, -1.75, -10)).toMatchObject({ dir: 's', index: 0 });
  expect(laneAt(map, 0, -TILE)).toBeNull();
});
```

(A T junction: 3 arms × 2 exits = 6 connectors.)

- [ ] **Step 2:** `npx vitest run map` → FAIL. **Step 3:** implement. **Step 4:** PASS + `npm test`.
- [ ] **Step 5:** lint, typecheck; commit `feat: road map built from tiles`.

### Task 3: Traffic — lights, priority, cars, pedestrians

**Files:**
- Create: `[lesson]/_lib/traffic/lights.ts`, `traffic/priority.ts`, `traffic/driver.ts`,
  `traffic/walkers.ts`, `traffic/world.ts`, `traffic/traffic.test.ts`
**Interfaces:**
- Consumes: Task 2 map API and level types.
- Produces:
  - types: `TrafficDef = { id: string; kind: 'car' | 'bus' | 'truck'; route: RouteDef; speedKmh: number; delayS?: number; stopAtM?: number }`;
    `WalkerDef = { id: string; crosswalk: number; fromSide: 'left' | 'right'; triggerM?: number; delayS?: number }`
    (`crosswalk` = index in `map.crosswalks`; side as seen by the player's start direction);
    `LightDef = { greenS: number; offsetS: number }`
  - `lightFor(def: LightDef | undefined, dir: Dir, time: number): LightPhase` — cycle: NS green
    `greenS`, yellow 3, all-red 1, EW green `greenS`, yellow 3, all-red 1; `offsetS` shifts it.
  - `yieldsTo(me: Movement, other: Movement, control: 'none' | 'light' | 'main', mainAxis?: 'ns' | 'ew'): boolean`
  - `type DriverStyle = { speedKmh: number; timeGapS: number; minGapM: number; obeysLights: boolean; yields: boolean }`
  - `type Agent = { id: string; kind: 'car' | 'bus' | 'truck' | 'player'; path: RoutePath; along: number; speed: number; style: DriverStyle; signal: 'left' | 'right' | null; x: number; z: number; heading: number; startS: number }`
  - `type Walker = { id: string; x: number; z: number; heading: number; walking: boolean; done: boolean }`
  - `type World = { map: RoadMap; level: SimLevel; time: number; agents: Agent[]; walkers: Walker[] }`
  - `createWorld(level: SimLevel): World`
  - `stepWorld(world: World, player: { x: number; z: number; heading: number; speed: number }, dt: number): void`
  - `driveAgent(world: World, agent: Agent, others: Obstacle[], dt: number): void` (used by the ghost)
  - `etaTo(agent: Agent, alongM: number): number` (seconds; `Infinity` if stopped and > 3 m away)

Driver: intelligent-driver model along `path`: `a = 1.5·(1 − (v/v0)⁴ − (s*/s)²)`, `s* = minGapM +
v·timeGapS + v·Δv/(2·√(1.5·2.5))`. Obstacles ahead along the path (first one counts): any agent or
the player whose centre is within 1.6 m of the path ahead; the stop line on red/yellow (yellow only
if it can stop at 2.5 m/s²) when `obeysLights`; the stop line of a junction when `yields` and some
road user (player included) with priority will reach the shared connector point within 4 s; a
crosswalk while a walker is on it within 1 lane of the path. Defaults: `timeGapS 1.5`, `minGapM 2.5`.
`stopAtM`: the agent brakes to a stop at that distance along its path and stays (a parked or
queued car). Walkers: 1.3 m/s across the crosswalk, start at `delayS` or when the player is within
`triggerM` (default 40 m) of the crosswalk.

- [ ] **Step 1: Write the failing tests** (`traffic.test.ts`, hand-built levels on the plus map)

```ts
it('a car follows the player and stops behind them, never inside them', () => {
  // player parked 40 m ahead in the same lane for 20 s
  expect(minGap).toBeGreaterThan(2);
});
it('stops at a red light and goes on green', () => { /* lightFor offset puts NS on red */ });
it('a car from the left yields to one from the right at an uncontrolled junction', () => {
  expect(yieldsTo({ crossId: 'x', from: 'n', turn: 'straight' }, { crossId: 'x', from: 'w', turn: 'straight' }, 'none')).toBe(true);
  expect(yieldsTo({ crossId: 'x', from: 'w', turn: 'straight' }, { crossId: 'x', from: 'n', turn: 'straight' }, 'none')).toBe(false);
});
it('a left turn yields to oncoming straight traffic on green', () => {
  expect(yieldsTo({ crossId: 'x', from: 'n', turn: 'left' }, { crossId: 'x', from: 's', turn: 'straight' }, 'light')).toBe(true);
});
it('the main road has priority', () => {
  expect(yieldsTo({ crossId: 'x', from: 'n', turn: 'straight' }, { crossId: 'x', from: 'e', turn: 'straight' }, 'main', 'ew')).toBe(true);
});
it('a car gives way to the player when the player has priority', () => { /* player from its right */ });
it('a walker starts when the player comes within 40 m and crosses in ~ width / 1.3 s', () => {});
```

(`from` is the travel direction of the approach: a car "from the right" of a northbound car travels west.)

- [ ] **Step 2:** FAIL. **Step 3:** implement (each file ≤ 350 lines). **Step 4:** PASS + `npm test`.
- [ ] **Step 5:** lint, typecheck; commit `feat: rule-following traffic`.

### Task 4: Rule library and level course

**Files:**
- Create: `[lesson]/_lib/rules/bodies.ts`, `rules/always.ts`, `rules/priority.ts`, `rules/lanes.ts`,
  `rules/index.ts`, `rules/rules.test.ts`, `[lesson]/_lib/levelCourse.ts`

**Interfaces:**
- Produces:
  - `type RuleId = 'redLight' | 'yieldPedestrian' | 'yieldVehicle' | 'followDistance' | 'laneForTurn' | 'signal' | 'rightLane'`
    (always on: collision, offRoad, speeding, keepRight, route, timeout)
  - `type SimLevel = { id: string; chapter: number; position: number; title: string; task: string; law: { clause: string | null; text: string }; limitKmh: number; timeLimitS?: number; tiles: Tile[]; player: RouteDef; traffic?: TrafficDef[]; walkers?: WalkerDef[]; light?: LightDef; rules: RuleId[]; flaw: GhostFlaw; flawReason: string }`
  - `type GhostFlaw = 'speed' | 'noYield' | 'runRed' | 'tailgate' | 'wrongLane' | 'noSignal' | 'oncomingLane'`
  - `type RuleState` (per-attempt counters), `judgeStep(world, playerAgent, car, cabin, state, dt): { verdict: Verdict; state: RuleState }`
  - `levelCourse(level: SimLevel): Course & { world: World }` — default `timeLimitS = round(route length / 5) + 30`;
    its `light(time)` is the light facing the player's current approach (`'green'` elsewhere)

Thresholds: speeding > limit + 3 km/h for > 1 s; keepRight: centre in an opposite-direction lane
> 0.5 s (not in a junction box); offRoad: centre off asphalt by > 0.5 m; collision: rectangles
(player 1.8 × 4.0 m, car 2.0 × 4.4, bus/truck 2.5 × 10, walker 0.6 × 0.6) overlapping by > 0.1 m;
route: leaving a junction on an arm the route did not plan; pass: within 5 m of the route's end.
redLight: front crosses its stop line while its light is red. yieldPedestrian: the player's body
overlaps a crosswalk while a walker is on the player's half of it or within 3.5 m of stepping onto
it and walking towards it. yieldVehicle: the player's front passes its stop line (or, on a road,
enters a connector point) while a road user it must yield to is in the conflict area or reaches it
within 3 s. followDistance: gap / speed < 1.0 s for 2 s at > 15 km/h. laneForTurn: a planned left
turn started from a lane other than the leftmost (right: other than lane 0). signal: a turn or lane
change without the matching signal on for ≥ 1 s before it began. rightLane: on a 2-lane direction,
in lane 1 for > 6 s while lane 0 is free 30 m ahead and no left turn is planned within 80 m.

- [ ] **Step 1: Write the failing tests** (`rules.test.ts`) — one pass and one fail per rule on small
  hand-built levels, plus:

```ts
it('waiting at red then going on green passes', () => {});
it('a walker already past the player's half does not block the player', () => {});
it('two courses of one level do not share state', () => {
  const a = levelCourse(level); const b = levelCourse(level);
  a.step(movedCar, START_CABIN, 5, 5);
  expect(b.world.time).toBe(0);
});
```

- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS + `npm test`.
- [ ] **Step 5:** lint, typecheck; commit `feat: traffic rules and level course`.

### Task 5: Levels of chapters 10, 11, 14, 15 + ghost driver + catalogue

**Files:**
- Create: `src/lib/simLevels/chapter10.ts`, `chapter11.ts`, `chapter14.ts`, `chapter15.ts`,
  `src/lib/simLevels/index.ts`, `[lesson]/_lib/ghost.ts`, `[lesson]/_lib/ghost.test.ts`
- Modify: `src/lib/levels.ts`, `src/lib/levels.test.ts`
- Delete: `src/lib/questions/player.ts`, `src/lib/questions/player.test.ts`

**Interfaces:**
- Produces:
  - `SIM_LEVELS: SimLevel[]`
  - `src/lib/levels.ts`: `type Level = { id: string; number: number; chapter: number; position: number; title: string; kind: 'intro' | 'drive'; sim?: SimLevel }`;
    `CHAPTERS: { index: number; title: string }[]` (0 'Ерөнхий ойлголт' + `TOPICS`), `chapterLevels`,
    `levelById`, `levelByNumber`, `isLevelUnlocked`, `nextLevel`, `TOTAL_LEVELS`, `passedCount`
    (same signatures as before; built from intro 1–5 + `SIM_LEVELS`)
  - `ghostDrive(level: SimLevel, flaw?: GhostFlaw): Verdict` — a player `Agent` driven by
    `driveAgent` with a careful style (`timeGapS 2`, obeys lights, yields, signals 2 s before each
    turn and lane change, speed `limit − 5`), stepped with `stepWorld` + `judgeStep` at 1/60 s.
    Flaws: `speed` limit + 15; `noYield` yields false; `runRed` obeysLights false; `tailgate`
    timeGapS 0.4, minGapM 1; `wrongLane` drops `laneChange` and starts in lane 0; `noSignal` never
    signals; `oncomingLane` drives the route offset one lane to the left.

Levels (task text = what the briefing says; it names every rule the level checks):

| id | Title | Setup | Rules | Flaw |
| --- | --- | --- | --- | --- |
| 10.1 | Замын баруун талаар | 6 road tiles, 3 oncoming cars | — | oncomingLane |
| 10.2 | 2 секундийн зай | lead car 40 km/h that stops at 180 m | followDistance | tailgate |
| 10.3 | Баруун эгнээнд | 2-lane road, start lane 1, change to 0 after 30 m | rightLane, signal | wrongLane |
| 10.4 | Зүүн эргэх эгнээ | 2-lane, light junction, start lane 0 → 1, turn left | laneForTurn, signal, redLight | wrongLane |
| 11.1 | Хотод 60 | long road, speed60 sign, light traffic | — | speed |
| 11.2 | Хурдны бүс 40 | tiles 2–4 `limitKmh 40` (speed40 / endSpeed40 signs) | — | speed |
| 11.3 | Явган хүн олонтой 20 | tiles 2–4 limit 20, pedWarn + speed20, walkers on pavement crosswalk | yieldPedestrian | speed |
| 11.4 | Хурдны хязгаар солигдох | limits 50 → 70 → 40 with signs | — | speed |
| 14.1 | Баруун гарын дүрэм | uncontrolled cross, car from the right goes straight | yieldVehicle | noYield |
| 14.2 | Гол зам | `main` cross, mainAxis ew, giveWay sign for the player, car on main road from the left | yieldVehicle | noYield |
| 14.3 | Зүүн эргэхдээ зам тавих | light cross, player turns left on green, 2 oncoming cars straight | yieldVehicle, redLight, signal | noYield |
| 15.1 | Гарцанд зам тавих | road tile with crosswalk, walker from the right | yieldPedestrian | noYield |
| 15.2 | Нөгөө талаас ирж буй хүн | walker from the left | yieldPedestrian | noYield |
| 15.3 | Эргэхдээ гарцанд | light cross with crosswalks, turn right on green, walker on exit crosswalk | yieldPedestrian, signal, redLight | noYield |
| 15.4 | Зогссон машины цаана | 2-lane road, car stopped in lane 1 before crosswalk (`stopAtM`), walker appears from its front | yieldPedestrian | noYield |

`flawReason` per level = the matching reason string from Global Constraints (e.g. 10.1 →
`Эсрэг урсгалын эгнээнд орлоо.`; 11.x → `Хурд хэтрүүллээ: ${limit} км/ц.` with that zone's limit).
`law.clause` from legalinfo.mn (Global Constraints rule); `law.text` one or two sentences.

- [ ] **Step 1: Write the failing tests** (`ghost.test.ts`, `levels.test.ts`)

```ts
describe.each(SIM_LEVELS.map((l) => [l.id, l] as const))('level %s', (_, level) => {
  it('passes when driven carefully', () => expect(ghostDrive(level).status).toBe('passed'));
  it('fails for its own mistake', () => {
    expect(ghostDrive(level, level.flaw)).toMatchObject({ status: 'failed', reason: level.flawReason });
  });
  it('names every checked rule in its task', () => expect(level.task.length).toBeGreaterThan(20));
});
// levels.test.ts
expect(CHAPTERS).toHaveLength(25);
expect(chapterLevels(14).map((l) => l.id)).toEqual(['14.1', '14.2', '14.3']);
expect(levelById('14.2')?.number).toBe(14002);
expect(levelById('6')).toBeNull();
expect(TOTAL_LEVELS).toBe(20);
```

- [ ] **Step 2:** FAIL. **Step 3:** write the levels and ghost; tune setups (not thresholds) until
  every level passes clean and fails for its flaw. **Step 4:** PASS + `npm test`.
- [ ] **Step 5:** lint, typecheck; commit `feat: chapters 10, 11, 14 and 15 as driving levels`.

### Task 6: Level scene and session

**Files:**
- Create: `[lesson]/_components/MapGround.tsx` (asphalt, pavements, grass), `MapMarkings.tsx`
  (centre/lane lines, stop lines, zebras), `MapSigns.tsx` (tile signs via `makeSign`, lights via
  `makeTrafficLights` showing `lightFor`), `CityBlocks.tsx` (seeded box buildings on empty cells
  within 2 cells of a tile), `TrafficCars.tsx` (`ConceptCar` per agent, blinking signal lamps),
  `Walkers.tsx` (`makePerson`), `LevelScene.tsx`, `LevelBriefing.tsx`, `LevelResult.tsx`,
  `LevelSession.tsx`, `[lesson]/_lib/levelActions.ts`
- Modify: `[lesson]/_features/LessonFeature.tsx`, `_components/Hud.tsx` (limit from `limitAt`
  via hud snapshot `limitKmh`)

**Interfaces:**
- Consumes: `levelCourse`, `World`, `useDrive(makeCourse, onPassed)`, `levelById`.
- Produces: `recordLevelPass(input: unknown): Promise<{ saved: boolean; nextLevelId: string | null; message: string }>`
  (zod: `levelNumber` int > 0, `timeMs` 5 000 – 1 800 000; auth; unlock check); `LessonFeature`
  routes every id through `levelById` (intro → `DrivingSession`, drive → `LevelSession`); locked →
  `redirect('/simulation?chapter=N')`; unknown → `notFound()`.

Briefing: chapter title · `n/4`, level title, task text, a top-down sketch of the route (SVG from
`routePath`), keys (Q/E, H, L, B). Result: pass/fail reason, `ЗХД ${clause}` linked to
`LEGALINFO_URL` (or chapter title when `clause` is null), `law.text`, buttons retry / next / all.

- [ ] **Step 1:** no unit test (R3F needs a DOM): verification is build + manual drive. Record this
  in the ledger.
- [ ] **Step 2:** implement; `npm run lint && npm run typecheck && npm run build` → pass.
- [ ] **Step 3:** dev server: drive `/simulation/14.1` and `/simulation/15.1`; check cars stop at
  lights and for the player, walkers cross, the result shows the rule.
- [ ] **Step 4:** commit `feat: play the chapter levels in 3D`.

### Task 7: 25-chapter map, clean-up, test link

**Files:**
- Modify: `src/app/simulation/_components/LevelMap.tsx`, `LevelTile.tsx`,
  `src/app/simulation/_features/LevelMapFeature.tsx`, `src/app/simulation/page.tsx`,
  `src/app/menu/_components/ProgressCount.tsx`, `[lesson]/_lib/scenarios.ts`,
  `[lesson]/_components/Briefing.tsx`, `[lesson]/_components/DrivingSession.tsx`,
  `[lesson]/_components/ResultPanel.tsx`, `src/app/tests/play/_components/ResultCard.tsx`,
  `src/app/tests/play/_features/PictureTest.tsx`
- Create: `src/app/simulation/_lib/mapData.ts`, `mapData.test.ts`
- Delete: `[lesson]/_lib/actions.ts`, `src/lib/lessons.ts`

**Interfaces:**
- Produces: `buildChapters(passed: ReadonlySet<number>): { index: number; title: string; done: number; tiles: { id: string; position: number; state: 'passed' | 'open' | 'locked' }[] }[]`;
  `LevelMap({ chapters, initialChapter })`; `?chapter=` parsed with zod (0–24, default 0).
  A chapter with no levels yet shows "Удахгүй". `ResultCard` gets `simHref: string | null`
  (`/simulation?chapter=${topicId}` when the test is a topic test) and shows
  "🚗 Энэ бүлгийг симуляцид жолоодох →".

- [ ] **Step 1: Write the failing test** (`mapData.test.ts`)

```ts
const chapters = buildChapters(new Set());
expect(chapters).toHaveLength(25);
expect(chapters[14].tiles.map((t) => t.state)).toEqual(['open', 'locked', 'locked']);
expect(chapters[3].tiles).toEqual([]); // not built yet → "Удахгүй"
expect(buildChapters(new Set([14001]))[14].tiles[1].state).toBe('open');
```

- [ ] **Step 2:** FAIL. **Step 3:** implement; intro lessons use `lessonScenario(n)` with template
  `ALL[n − 1]` and briefing "Ерөнхий ойлголт · n/5"; `DrivingSession` saves with `recordLevelPass`;
  `ProgressCount` shows `passedCount / TOTAL_LEVELS`. **Step 4:** PASS + `npm test`, lint,
  typecheck, build.
- [ ] **Step 5:** commit `feat: simulation map with the 24 test chapters`.
