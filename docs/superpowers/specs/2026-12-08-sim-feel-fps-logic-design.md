# Driving sim — frame rate, driving feel, junction logic — design

Date: 2026-12-08 (build day: 2026-12-09) · Branch: `feat/driving-sim-foundation` (split into PRs later)

## Intent and why

The user's goal: **"feel like I am sitting in a real car — that is the biggest achievement."**
Today's work made it look real (real car model, rigged hands, photo environment). Tomorrow makes it
_run_ and _drive_ like a real car, and starts teaching the rules that need a real road layout
(turning at junctions, signalling, giving way) — most of the 800 test topics can't be taught on the
current straight road.

Order (agreed with the user): **1. frame rate → 2. driving feel → 3. junction logic.**
Frame rate first because every other improvement is judged through it.

## Goals

1. **Frame rate.** 60 fps on a normal GPU, ≥ 30 fps on the dev PC once its GPU driver is installed
   (it renders in software today — "Microsoft Basic Render Driver"). No visible stutter when a
   lesson starts. A dev-only fps readout to measure it.
2. **Driving feel.** Weight shifts forward under braking and back under throttle and changes grip;
   tyres lose grip progressively (no on/off grip); ABS; engine braking; steering returns to centre
   faster with speed; smooth hand-over between low- and high-speed physics; the driver's head leans
   with braking and cornering. Physics constants match the real car model.
3. **Junction logic.** A crossroads in the road; lessons that require a left or right turn, turn
   signals (Q/E) checked by the rules, giving way to oncoming traffic when turning left, cross traffic
   that obeys the traffic light, and an "overtake a stopped car" lesson with signals.

## Non-goals (tomorrow)

Curved roads, roundabouts, railway crossings, parking, manual gearbox/clutch, multiplayer, mobile
controls, the 800-question quiz mode, a rigged human driver body, rendering the car's own dash display.

## Anti-goals

- Anything that makes the car feel _less_ stable for a learner (no drift-game handling).
- Rules that fail a careful driver for something they couldn't see or know (every new rule gets a
  clear Mongolian fail message and is visible in the scene).
- Losing determinism: world objects stay pure functions of time; physics stays a fixed 120 Hz step.

## Constraints

- AGENTS.md: 150 lines per file, no `any`, thin pages, route-private `_lib/_components/_hooks`,
  shared code in `src/components` / `src/lib`, no test/scratch files in the repo, `console.error` only.
- React Compiler lint rules (refs passed as props named `*Ref`, no `Math.random` in render, mutate
  memo values only through refs).
- `vehicle.ts` is already 138 lines → must be split before adding physics.
- Assets: any new download needs the user's OK. **gltf-transform CLI (npm) needs that OK.**

## Approaches considered

| Area    | Option                                                                       | Trade-off                                                                   | Pick    |
| ------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------- |
| Physics | **Upgrade our own bicycle model** (weight transfer, Pacejka-lite tyres, ABS) | Keeps exact, repeatable numbers the rules depend on; small                  | **yes** |
| Physics | Rapier / cannon-es raycast vehicle                                           | More "physical" suspension, but non-deterministic, WASM, harder rule checks | no      |
| Roads   | **Data layout: straight main road + one optional crossroads**                | Enough for turning/yield/signal lessons; simple geometry and rules          | **yes** |
| Roads   | General road graph (splines, any junction)                                   | Needed for curves/roundabouts later; too big for one day                    | later   |
| FPS     | **Compress + strip the model, adaptive mirrors/shadows**                     | Biggest wins first, measurable                                              | **yes** |
| FPS     | Bake a low-poly car by hand                                                  | Best fps, but loses the realism the user asked for                          | no      |

## Design

### 1. Frame rate

- **Smaller car file:** `gltf-transform optimize` → meshopt geometry + WebP textures capped at
  1024 px. Target ~3 MB (from 11.8 MB). drei `useGLTF` already decodes meshopt. Keep the original
  out of `public/` (don't ship both).
- **Stripped copies:** `prepareCar(scene, { exterior: true })` hides every node named `Interior*`,
  `Engine`, `Axles`, brake pads/discs → used for oncoming traffic and the menu car.
  The player's car in cockpit view hides `Engine`, `Axles`, `BodyUnderside`, brake parts.
- **Mirrors adapt to quality:** high = one mirror per frame (today), medium = every 2nd frame,
  low = every 4th frame and half resolution. Mirrors off in chase view (already).
- **Shadows:** shadow map updates every 2nd frame (`shadowMap.autoUpdate=false` + manual
  `needsUpdate`), tighter shadow camera (±25 m), only the player car and near props cast.
- **Warm-up:** compile shaders behind the briefing screen (`gl.compile(scene, camera)` once the
  model is loaded) so the first seconds of driving don't stutter.
- **Measure:** dev-only `FpsMeter` overlay (average + worst frame of the last 2 s), rendered only
  when `process.env.NODE_ENV === 'development'`.

### 2. Driving feel (split `vehicle.ts`)

New files in `_lib/`: `carParams.ts` (constants), `tyre.ts` (force curve), `drivetrain.ts`
(engine torque, gears, auto shift, engine braking), `vehicle.ts` (state + step).

- **Match the real car:** wheelbase 2.80 m (cg→front 1.30, cg→rear 1.50), wheel radius 0.361 m,
  mass 1450 kg, cg height 0.50 m. Engine stays modest (learner car feel, ~0–100 in 10–12 s).
- **Weight transfer:** `ΔFz = m · aLong · h / L`, front load = static + transfer under braking,
  rear load = static − transfer (and the reverse under throttle). Uses last step's acceleration.
- **Tyres (Pacejka-lite):** `F = D · sin(C · atan(B · α))`, `D = μ · Fz`, C ≈ 1.4, B from cornering
  stiffness. Friction circle: lateral limit shrinks with braking/drive force on that axle.
- **ABS:** brake force on each axle capped at 95 % of its available grip; handbrake bypasses ABS on
  the rear (locks it).
- **Engine braking:** throttle 0 in gear → −(rpm/redline)·30 Nm at the engine.
- **Low-speed blend:** blend kinematic → dynamic between 1.5 and 3.5 m/s instead of a hard switch.
- **Idle creep:** automatic creeps to ~6 km/h on flat road with no pedals (already roughly true —
  keep it, verify).
- **Steering feel (`useDrivingInput`):** return-to-centre rate grows with speed
  (`RETURN_SPEED · (1 + speed/15)`); steer-in rate drops slightly with speed.
- **Head motion (`useHeadLook` or a sibling hook):** neck moves forward up to 4 cm under hard
  braking, back under throttle, sideways up to 3 cm in corners, smoothed.
- **Check numbers (scripted drives in the scratchpad, not in the repo):** 0–100 km/h 10–12 s,
  100–0 braking 36–42 m, steady cornering ~0.85–0.95 g, no creep when braked, no jolt at 2–3 m/s,
  handbrake turn still possible at low speed.

### 3. Junction logic

**Road layout** (`_lib/roadLayout.ts`): `Junction = { z: number; control: 'light' | 'priority' }`;
scenarios gain `junction?: Junction` and `route: 'straight' | 'left' | 'right'`. Cross road runs
along x, two lanes, same width as the main road, extends ±200 m.

- **Drawing:** `Road.tsx` keeps the main road; new `CrossRoad.tsx` draws the cross road, its lane
  dashes, stop lines on all four arms, and the junction box. `terrainHeight` gets an optional
  `crossZ` so the terrain is flat along the cross road too; props/posts skip the cross road.
- **Where the car may be (`isOnRoad`)**: inside the main road strip, or inside the cross road strip
  near the junction. Replaces the `|x|` check in `rules.ts`.
- **Finish:** `straight` = main road end (today); `left` = x < −60; `right` = x > 60 — and in the
  correct lane of the cross road (right-hand traffic: after a right turn the car must be at
  z > junction.z, after a left turn z < junction.z).

**Turn signals:** Q = left, E = right (toggle); auto-cancel when heading has changed > 60° since it
was switched on (like a real stalk). HUD shows blinking arrows; engine synth adds the tick.
Rules (`_lib/rules/signals.ts`): the correct signal must have been on ≥ 2 s when the car's front
crosses the stop line before a turn → else fail **"Эргэхийн өмнө дохио өгөөгүй."**; wrong direction
→ **"Буруу тийш дохио өглөө."**

**Left turn gives way** (`_lib/rules/junction.ts`): an oncoming car goes straight through the
junction; while the player is inside the junction box turning left, if that car's time to reach
the box is < 3 s → fail **"Эсрэг чиглэлээс шулуун явж буй тээврийн хэрэгсэлд зам тавьж өгөөгүй."**

**Cross traffic + lights:** cross cars move along x as pure functions of time and of the player's
light phase (they go when the player's light is red, stop at their stop line otherwise).
Collisions use the same circle test as oncoming cars. The traffic-light template moves to the
junction.

**Overtake a stopped car** (`obstacle-pass`): a broken-down car with hazard lights in the player's
lane; signal left ≥ 2 s before crossing the centre line, only cross when no oncoming car is within
4 s, signal right before returning. The centre-line rule is relaxed only while passing the obstacle.

**New templates and categories** (zero-based indices in `src/lib/lessons.ts`):
`junction-right`, `junction-left` → 6 "Хөдөлгөөн эхлэх, маневр", 11 "Уулзвар нэвтрэх";
`traffic-light` (now at a junction, with cross traffic) → 4, 11; `obstacle-pass` → 7, 9.
Briefing text explains the route ("Уулзвараас баруун тийш эргэнэ").

**File split:** `rules.ts` becomes a dispatcher; `_lib/rules/{road,signals,junction,events}.ts`
hold the checks (each < 150 lines).

## Builder questions, settled (Claude's calls)

- Gamepad / USB wheel signals: left bumper (button 4) = left, right bumper (button 5) = right.
- Junction position: `junction.z = scenario.lineZ`; stop lines at `junction.z + ROAD_HALF_WIDTH + 1`
  on the main road (and the mirrored spot on the other three arms).
- Left-turn oncoming car: starts when the player is 60 m from the junction (same trigger as the
  traffic light today, `shouldEventStart`), timed to reach the junction ~1 s after a careful player
  would — so waiting is required, rushing fails.
- Facing −x after a left turn, the right-hand lane is z < junction.z; facing +x after a right turn
  it is z > junction.z.

## What's left to the builder

Exact tyre constants (tune until the check numbers hold), the visual design of the signal arrows
(follow the existing HUD style), cross-road prop placement, how many cross cars per difficulty.

## Calls Claude made (check these)

- Physics stays our own model (determinism for the rules) — Rapier rejected.
- One crossroads per lesson, straight roads only — curves/roundabouts later.
- Q/E for signals (A/D are steering), auto-cancel after a 60° heading change.
- Engine stays "learner car" strength even though the model looks like a supercar.
- Mongolian fail messages above are drafts — a native speaker on the team should check wording.

## Risks

- Compression tool download needs the user's OK; if declined, only the stripping/adaptive parts ship.
- Software rendering on the dev PC will stay slow whatever we do — the GPU driver is the real fix.
- Junction turning makes the off-road/centre-line rules more complex; the scripted drivers must
  cover a careful and a careless driver for every new template.
