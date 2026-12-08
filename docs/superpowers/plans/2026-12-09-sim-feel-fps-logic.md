# Frame rate, driving feel and junction logic — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the lesson run smoothly, drive like a real car, and teach turning at a junction with signals and right-of-way.

**Architecture:** Three tracks in order — frame rate (model compression, stripped copies, adaptive mirrors/shadows, shader warm-up), physics (split `vehicle.ts`, weight transfer, Pacejka-lite tyres, ABS, engine braking), logic (one optional crossroads per scenario, turn signals, split rule modules, cross traffic). World objects stay pure functions of time; physics stays a fixed 120 Hz step.

**Tech Stack:** Next.js 16 · React 19 · three 0.187 · @react-three/fiber 9 · @react-three/drei 10 · TypeScript. Checks run as scratch scripts with `node --experimental-strip-types` (Node 22).

**Spec:** `docs/superpowers/specs/2026-12-08-sim-feel-fps-logic-design.md`

Route folder below = `src/app/simulation/[lesson]/` (abbreviated `L/`).

## Global Constraints

- Max 150 lines per file; no `any`; `console.error` only; `===`; `const` over `let`.
- **No test files in the repo.** Every check script lives in the session scratchpad and is deleted after use.
- React Compiler lint: refs passed as props are named `*Ref`; mutate `useMemo` values only through a ref; no `Math.random` in render.
- World objects (cars, pedestrian, lights) are pure functions of `(scenario, eventStart, time)`.
- New downloads need the user's OK in chat (Task 2's `npx @gltf-transform/cli`).
- Fail messages are Mongolian, exactly as written in this plan.
- Before each commit: `npx prettier --write src && npx eslint . && npx tsc --noEmit` clean (ignore pre-existing `LayoutProps`/`PageProps` lines). Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Compression renames or merges nodes** → the steering wheel, wheels and grips stop working. Expect every name in `REQUIRED_NODES` to survive (Task 2 check).
2. **Turning the wrong way** at a junction (lesson says left, player turns right) → fail with "Буруу чиглэлд эргэлээ.", never a pass or a silent hang (Task 12 check).
3. **Waiting inside the junction box** while the oncoming car passes must _not_ fail; only crossing its path does (Task 12 check).
4. **Signal auto-cancel**: signal on early, then cancelled by the turn itself → still counts as "signalled" because it is judged when the front crosses the stop line (Task 12 check).
5. **Old lessons unchanged**: the five existing templates give the same pass/fail results after the rules split (Task 10 check).

---

### Task 0: Scratch check harness (not committed)

**Files:** scratchpad only — `alias-hook.mjs`, `run.mjs`.

**Interfaces:** Produces: `node --experimental-strip-types --import ./alias-hook.mjs <check>.ts` runs any check that imports repo files with `@/` and relative `.ts` imports.

- [ ] **Step 1:** Write `alias-hook.mjs` registering a `resolve` hook: `@/x` → `file:///C:/Users/my%20tech/Documents/final-team-project/src/x.ts`; extension-less relative specifiers → try `.ts`. (Paths contain a space and `[lesson]`, so always build `file://` URLs with `pathToFileURL`.)
- [ ] **Step 2:** Smoke check `smoke.ts`: import `createVehicle`, `stepVehicle` from `L/_lib/vehicle.ts`, drive full throttle 15 s at dt 1/120, `assert(speedKmh(state) > 100)`.
- [ ] **Step 3:** Run it. Expected: exit code 0.

---

## Track 1 — Frame rate

### Task 1: Dev-only FPS meter

**Files:** Create `L/_lib/fpsStore.ts`, `L/_components/FpsProbe.tsx`, `L/_components/FpsMeter.tsx`; modify `L/_components/DrivingSession.tsx`.

**Interfaces:** Produces `createFpsStore(): { subscribe(cb): () => void; get(): FpsReading; set(r: FpsReading): void }`, `type FpsReading = { average: number; worstMs: number }`.

- [ ] **Step 1:** `FpsProbe` (inside `<Canvas>`) collects frame deltas in `useFrame` and publishes `{ average, worstMs }` every 0.5 s over the last 2 s.
- [ ] **Step 2:** `FpsMeter` (DOM, top-right, small chip in the HUD style) reads it with `useSyncExternalStore`. Both render only when `process.env.NODE_ENV === 'development'`.
- [ ] **Step 3:** Open `http://localhost:3000/simulation/1`, start the lesson. Expected: chip shows e.g. `24 fps · 61 ms`; `npm run build` output page has no chip.
- [ ] **Step 4:** Note today's numbers (cockpit, chase, menu) in `claude/CHANGES.md`. Commit `feat: dev fps meter`.

### Task 2: Compress the car model (needs the user's OK first)

**Files:** Replace `public/models/car/CarConcept.glb`; modify `public/CREDITS.md`.

- [ ] **Step 1:** Ask the user: "Download and run the gltf-transform CLI (`@gltf-transform/cli` from npm) to shrink the car from 11.8 MB to ~3 MB?" Stop the task if declined.
- [ ] **Step 2:** In the scratchpad: `npx @gltf-transform/cli optimize <orig> <out> --compress meshopt --texture-compress webp --texture-size 1024 --join false --flatten false --instance false --palette false --simplify false --prune false`.
- [ ] **Step 3:** Check script `nodes.ts`: parse the GLB JSON chunk; `assert` every name in `REQUIRED_NODES = ['InteriorSteeringCylinder','InteriorSteeringWheel02','WheelFrontL','WheelFrontR','WheelRearL','WheelRearR','BodyDoorLMirror','BodyDoorRMirror']` exists and `extensionsRequired` contains only `EXT_meshopt_compression` / `EXT_texture_webp`.
- [ ] **Step 4:** Copy `<out>` over the repo file. Browser: lesson, chase view (C), menu all show the car; steering and wheels still move. Expected file size ≤ 4 MB.
- [ ] **Step 5:** Add "compressed with gltf-transform (meshopt, WebP 1024)" to the CarConcept changes line in `CREDITS.md`. Commit `perf: compress car model`.

### Task 3: Stripped car copies

**Files:** Modify `src/components/scene/carModel.ts`, `src/components/scene/ConceptCar.tsx`, `L/_components/RealCar.tsx`.

**Interfaces:** Produces `prepareCar(scene: Object3D, options?: { strip?: 'exterior' | 'cockpit' }): PreparedCar`.

- [ ] **Step 1:** Check `strip.ts`: build a fake tree (`Object3D`s named `InteriorSeatsFrame1`, `Engine`, `Axles`, `WheelFrontLBrakeDisc`, `BodyHood`, `InteriorSteeringCylinder` + `InteriorSteeringWheel02` child, four `Wheel*` nodes). Assert: `'exterior'` hides `InteriorSeatsFrame1`, `Engine`, `Axles`, `WheelFrontLBrakeDisc`, keeps `BodyHood`; `'cockpit'` hides `Engine`, `Axles`, brake parts, keeps every `Interior*`. Run → fails (option missing).
- [ ] **Step 2:** Implement: hide by name prefix lists `EXTERIOR_HIDE = ['Interior','Engine','Axles']` + `/Brake(Pad|Disc)$/`; `COCKPIT_HIDE = ['Engine','Axles','BodyUnderside']` + the same brake regex. Run → passes. (The fake tree's steering parts let `prepareCar` find what it needs.)
- [ ] **Step 3:** `ConceptCar` (menu + traffic) uses `'exterior'`; `RealCar` uses `'cockpit'`. Browser: menu car's windows show an empty cabin outline at distance (acceptable), lesson unchanged. FPS meter higher in chase view with traffic (lesson where template is `oncoming`). Commit `perf: strip hidden car parts`.

### Task 4: Adaptive mirrors, shadow throttle, shader warm-up

**Files:** Modify `L/_components/TopMirrors.tsx`, `Cockpit.tsx`, `PlayerCar.tsx`, `DrivingScene.tsx`, `DrivingSession.tsx`; create `L/_components/ShadowThrottle.tsx`, `L/_components/WarmUp.tsx`.

**Interfaces:** `TopMirrors({ quality }: { quality: 0 | 1 | 2 })`; `quality` passed DrivingSession → DrivingScene → PlayerCar → Cockpit. `ShadowThrottle({ everyFrames }: { everyFrames: number })`. `WarmUp()` (no props).

- [ ] **Step 1:** TopMirrors: render one mirror every `[4, 2, 1][quality]` frames; at quality 0 use half-size FBOs (`useFBO` sizes ×0.5). Changing quality mid-lesson must not throw (FBOs are re-created by `useFBO` — verify by toggling `quality` with React DevTools or forcing `setQuality(0)` temporarily).
- [ ] **Step 2:** ShadowThrottle sets `gl.shadowMap.autoUpdate = false` on mount (restore on unmount) and `gl.shadowMap.needsUpdate = true` every `everyFrames` frames; DrivingScene mounts it with `everyFrames={2}`. PlayerCar shadow camera bounds ±25 (was ±40).
- [ ] **Step 3:** WarmUp, placed inside the same `<Suspense>` as `RealCar` so it mounts after the model loads: one `useEffect` → `gl.compile(scene, camera)`.
- [ ] **Step 4:** Browser: no hitch in the first 2 s after "Эхлэх"; FPS meter vs Task 1 numbers recorded in CHANGES.md. Commit `perf: adaptive mirrors, shadow throttle, shader warm-up`.

---

## Track 2 — Driving feel

### Task 5: Split `vehicle.ts`, match the real car

**Files:** Create `L/_lib/carParams.ts` (the `CAR` object), `L/_lib/tyre.ts`, `L/_lib/drivetrain.ts` (`engineTorque`, `gearRatio`, `wheelRpm`, `shiftGear`); modify `L/_lib/vehicle.ts` (state, `createVehicle`, `selectDirection`, `stepVehicle`, `speedKmh`, `STEERING_RATIO`).

**Interfaces:** Public exports of `vehicle.ts` unchanged (`DriveInput`, `VehicleState`, `createVehicle`, `selectDirection`, `stepVehicle`, `speedKmh`, `STEERING_RATIO`). `carParams.ts` exports `CAR` with new fields `cgHeight: 0.5`.

- [ ] **Step 1:** Check `baseline.ts` (scripted drives, dt 1/120): `zeroTo100()` seconds, `brake100()` metres, `skidpad(radius 40)` lateral g. Run on the _current_ code and write the three numbers down.
- [ ] **Step 2:** Move code into the new files with no behaviour change. Re-run → same three numbers (±1 %).
- [ ] **Step 3:** Change constants to the real car: `mass 1450`, `cgToFront 1.30`, `cgToRear 1.50`, `wheelRadius 0.361`, `inertia 2400`. Re-run; expected 0–100 in 10–13 s, 100–0 in 36–44 m (tune `finalDrive`/`maxBrake` if outside). Commit `refactor: split vehicle physics, real-car constants`.

### Task 6: Weight transfer, Pacejka-lite tyres, friction circle, ABS

**Files:** Modify `L/_lib/tyre.ts`, `L/_lib/vehicle.ts`; `VehicleState` gains `accelLong: number` (last step's longitudinal acceleration, m/s²).

**Interfaces:** `tyre.ts` exports `lateralForce(slipAngle: number, load: number, cornerStiffness: number, longitudinalUse: number): number` (`longitudinalUse` = |Fx| / (μ·Fz), 0..1) and `TYRE = { mu: 1.0, shapeC: 1.4 }`.

- [ ] **Step 1:** Extend `baseline.ts` with assertions: `zeroTo100` 10–13 s; `brake100` 36–42 m **and** the car stays within 0.3 m of its lane centre while braking straight; `skidpad` 0.85–0.95 g; "brake in a 40 m-radius corner at 60 km/h" → car keeps turning (yaw rate > 0 throughout) — proves ABS keeps steering. Run → some fail.
- [ ] **Step 2:** Implement per the spec formulas:

  ```
  transfer = mass * accelLong * cgHeight / wheelbase      // + under throttle
  loadFront = staticFront - transfer;  loadRear = staticRear + transfer
  F = D * sin(C * atan(B * α)),  D = mu * load * sqrt(1 - min(1, longitudinalUse)²),
  B = cornerStiffness / (C * D)
  ABS: per-axle brake force ≤ 0.95 * mu * load (rear unlimited when handbrake)
  ```

- [ ] **Step 3:** Run → all pass. Commit `feat: weight transfer, progressive tyres, ABS`.

### Task 7: Engine braking, low-speed blend, idle creep

**Files:** Modify `L/_lib/drivetrain.ts`, `L/_lib/vehicle.ts`.

**Interfaces:** `drivetrain.ts` adds `engineBrakeTorque(rpm: number): number` = `-(rpm / CAR.redlineRpm) * 30`.

- [ ] **Step 1:** Add checks: coasting from 80 km/h for 5 s with no pedals loses 8–20 km/h; no pedals from standstill in D → speed settles at 4–8 km/h; brake held → speed 0 and stays 0; sweeping speed 1→4 m/s at constant steer, yaw rate never jumps more than 0.05 rad/s between steps. Run → fail.
- [ ] **Step 2:** Implement engine braking (throttle 0, gear > 0) and blend: `w = clamp((speed - 1.5) / 2, 0, 1)`, `yawRate = lerp(kinematic, dynamic, w)` (same for `vLat`). Run → pass. Commit `feat: engine braking and smooth low-speed handling`.

### Task 8: Steering return by speed, head sway

**Files:** Modify `L/_hooks/useDrivingInput.ts` (`read(dt, speed)`), `L/_components/PlayerCar.tsx` (pass speed), `L/_hooks/useHeadLook.ts`, `L/_components/Cockpit.tsx`.

**Interfaces:** `InputReader.read(dt: number, speedMs: number): DriveInput`. `useHeadLook(headRef, basePitch, sessionRef: RefObject<Session>)`.

- [ ] **Step 1:** Input: return rate `RETURN_SPEED * (1 + speedMs / 15)`; steer-in rate `STEER_SPEED / (1 + speedMs / 40)`.
- [ ] **Step 2:** Head sway: from `session.car.accelLong` and `vLong * yawRate`, offset the neck by `z: clamp(-accelLong * 0.006, -0.04, 0.04)`, `x: clamp(-lateral * 0.004, -0.03, 0.03)`, eased (`delta * 4`).
- [ ] **Step 3:** Browser: hard braking from 60 km/h → view dips forward slightly; release A/D at 80 km/h → wheel snaps back visibly faster than at 10 km/h. Commit `feat: speed-sensitive steering return, head sway`.

---

## Track 3 — Junction logic

### Task 9: Scenario model and road layout

**Files:** Create `L/_lib/roadLayout.ts`; modify `L/_lib/scenarios.ts` (split copy texts into `L/_lib/scenarioCopy.ts` if over 150 lines).

**Interfaces:** Produces:

- `type Route = 'straight' | 'left' | 'right'`, `type Junction = { z: number; control: 'light' | 'priority' }`
- `Template` adds `'junction-right' | 'junction-left' | 'obstacle-pass'`; `Scenario` adds `route: Route`, `junction: Junction | null`, `obstacleZ: number | null`
- `stopLineZ(j: Junction): number` = `j.z + ROAD_HALF_WIDTH + 1`
- `isInJunctionBox(j: Junction, x: number, z: number): boolean`
- `isOnRoad(s: Scenario, x: number, z: number): boolean` (main strip `|x| ≤ ROAD_HALF_WIDTH + 0.6`, or cross strip `|z - j.z| ≤ ROAD_HALF_WIDTH + 0.6` and `|x| ≤ 200`)
- `routeResult(s: Scenario, car: VehicleState): 'pending' | 'done' | 'wrong-way' | 'wrong-lane'`

- [ ] **Step 1:** Check `layout.ts`: for `junction-left` lesson: `isOnRoad` true at `(−50, j.z − 1.7)`, false at `(−50, j.z − 10)`; `routeResult` = `'done'` at `x = −61, z = j.z − 1.7`; `'wrong-lane'` at `x = −61, z = j.z + 1.7`; `'wrong-way'` at `x = +61`. For `junction-right` the mirror (`done` at `x = 61, z = j.z + 1.7`). For `speed-limit` lessons `junction` is `null` and `routeResult` is `'done'` only past `z < −roadLength`. Run → fail.
- [ ] **Step 2:** Implement. Category mapping (zero-based): `4: ['traffic-light']`, `6: ['junction-right','junction-left','stop-sign']`, `7: ['obstacle-pass','oncoming']`, `9: ['obstacle-pass','oncoming']`, `11: ['junction-right','junction-left','traffic-light','stop-sign']`; `traffic-light` lessons get a `junction` with `control: 'light'`, junction templates `control: 'priority'`, `junction.z = lineZ`. Copy:
  - `junction-right`: title "Баруун эргэлт", instruction "Уулзвар дээр дохио өгч баруун тийш эргэнэ үү."
  - `junction-left`: title "Зүүн эргэлт", instruction "Дохио өгч, эсрэг урсгалд зам тавьж өгөөд зүүн тийш эргэнэ үү."
  - `obstacle-pass`: title "Саад тойрох", instruction "Зогсож буй машиныг дохио өгч, эсрэг урсгалгүй үед тойрон гарна уу."
- [ ] **Step 3:** Run → pass. Commit `feat: junction road layout and new lesson types`.

### Task 10: Split the rules (no behaviour change)

**Files:** Create `L/_lib/rules/road.ts` (off-road, centre line, collisions, speeding), `L/_lib/rules/events.ts` (stop sign, red light, pedestrian), `L/_lib/rules/context.ts`; modify `L/_lib/rules.ts` (dispatcher: `checkRules` keeps its signature).

**Interfaces:** `type RuleContext = { scenario: Scenario; car: VehicleState; memo: RuleMemo; time: number; dt: number; front: Point; speed: number }`. Each rule: `(ctx: RuleContext) => string | null` (fail message or null); `events.ts` also mutates `ctx.memo` progress flags.

- [ ] **Step 1:** Check `drivers.ts`: for each old template, a careful scripted driver passes and a reckless one fails with today's exact message (reuse the logic of the earlier scratch `drive.mts`). Run on current code → record results.
- [ ] **Step 2:** Split. Off-road uses `isOnRoad`. Re-run → identical results. Commit `refactor: split rule checks`.

### Task 11: Turn signals (input, session, HUD, sound)

**Files:** Modify `L/_hooks/useDrivingInput.ts`, `L/_lib/session.ts`, `L/_lib/hudStore.ts`, `L/_components/Hud.tsx`, `L/_hooks/engineSynth.ts`, `L/_hooks/useEngineSound.ts`, `L/_components/ControlsHint.tsx`.

**Interfaces:** `type Signal = 'left' | 'right' | null`. `InputReader.consumeSignalToggle(): 'left' | 'right' | null` (Q/E, gamepad buttons 4/5). `Session` adds `signal: Signal`, `signalSince: number`, `signalHeading: number`. `setSignal(session, toggle)` in `session.ts`: same side again → off; auto-off when `|heading - signalHeading| > π/3`. `HudState` adds `signal: Signal`.

- [ ] **Step 1:** Check `signal.ts`: toggle left → `signal 'left'`, `signalSince = time`; toggle left again → `null`; toggle left, rotate heading by 1.1 rad, advance → `null`.
- [ ] **Step 2:** Implement; HUD shows a blinking volt arrow on the matching side (1.5 Hz); synth adds a 1.5 Hz tick (short 2 kHz click, gain 0.15) while a signal is on. ControlsHint adds `['Q / E', 'Эргэлтийн дохио']`.
- [ ] **Step 3:** Run check → pass; browser: Q blinks left + ticks, turning 90° cancels it. Commit `feat: turn signals`.

### Task 12: Junction drawing, traffic and rules

**Files:** Create `L/_components/CrossRoad.tsx`, `L/_components/CrossTraffic.tsx`, `L/_components/ObstacleCar.tsx`, `L/_lib/junctionTraffic.ts`, `L/_lib/rules/signals.ts`, `L/_lib/rules/junction.ts`; modify `src/components/scene/Terrain.tsx` (`terrainHeight(x, z, flatHalfWidth, crossZ?: number)`), `SteppeScatter.tsx`, `RoadsideFurniture.tsx` (skip `|z - crossZ| < 12`), `L/_components/DrivingScene.tsx`, `L/_components/TrafficLight.tsx` (four heads at the junction), `L/_lib/rules.ts` (`RuleMemo` adds `signalledAtLine: boolean`, `passing: boolean`).

**Interfaces:** `junctionTraffic.ts`: `crossCar(s: Scenario, i: number, eventStart: number | null, time: number): Point | null` (moves along x while the player's light is red, waits at its stop line otherwise); `turnConflictCar(s, eventStart, time): Point | null` (left-turn oncoming car, starts at the 60 m trigger, reaches the box ~1 s after a careful player); `obstacle(s): Point | null`.

- [ ] **Step 1:** Extend `drivers.ts` with the new templates; each pair must give exactly these results:
  - `junction-right`: careful (signal E 3 s before the line, turn into z > j.z) → `passed`; no signal → "Эргэхийн өмнө дохио өгөөгүй."; signal Q then turn right → "Буруу тийш дохио өглөө."
  - `junction-left`: careful (signal, stop in the box until the oncoming car passes, turn) → `passed`; driver waiting in the box while the car passes then turning → `passed` (Review Focus 3); rushing across in front of it → "Эсрэг чиглэлээс шулуун явж буй тээврийн хэрэгсэлд зам тавьж өгөөгүй."; turning right instead → "Буруу чиглэлд эргэлээ." (Review Focus 2); finishing in the wrong lane → "Буруу эгнээнд орлоо."
  - Signal on 3 s, auto-cancelled during the turn → still `passed` (Review Focus 4).
  - `traffic-light` (junction): waiting for green → `passed`; through red → "Улаан гэрлээр гарлаа."; hitting a cross car → "Өөр тээврийн хэрэгсэлтэй мөргөлдлөө."
  - `obstacle-pass`: signal, wait for gap, pass, signal back → `passed`; no left signal → "Эгнээ солихын өмнө дохио өгөөгүй."; pulling out with an oncoming car < 4 s away → "Эсрэг урсгалд саад учрууллаа."
    Run → fail.
- [ ] **Step 2:** Implement rules (`signals.ts` judges at the moment the front crosses `stopLineZ` / the centre line: correct `signal` held ≥ 2 s; `junction.ts`: conflict = player inside the oncoming lane's path within the box while `turnConflictCar` time-to-box < 3 s; route via `routeResult`). Run → pass.
- [ ] **Step 3:** Draw: CrossRoad (asphalt via `useSurface`, lane dashes, four stop lines), CrossTraffic and the oncoming conflict car with `ConceptCar` (`'exterior'`), ObstacleCar with blinking amber lights (1.5 Hz). Terrain flat along the cross road.
- [ ] **Step 4:** Browser: lesson in category 12 ("Уулзвар нэвтрэх", e.g. `/simulation/441`) shows the junction, cross cars obey the light, chase view (C) looks right during a turn. Commit `feat: junctions, turn rules, cross traffic`.

### Task 13: Wrap-up

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm run build` → all pass.
- [ ] **Step 2:** Update `claude/CHANGES.md` (what changed, before/after fps, new controls Q/E) and `docs/superpowers/specs/2026-12-08-driving-sim-design.md` templates table.
- [ ] **Step 3:** Delete scratch check scripts. Commit `docs: log feel/fps/junction work`.
