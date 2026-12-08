# Claude change log

What Claude Code built on branch `feat/driving-sim-foundation`, and the calls it made along the way.
Full design: `docs/superpowers/specs/2026-12-08-driving-sim-design.md`.

## 2026-12-08 — 3D driving simulator, first slice

### Pages

| Route             | What it does                                                                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`               | Bordered (frosted-glass card) Clerk sign-in over a live 3D low-poly car driving the steppe. Mouse = car changes lane + camera swings, click = new paint colour. Signed-in users go straight to `/menu`. |
| `/menu`           | Same driving background. Two big menu lines: **800 тест симуляци** (open) and **800 тест** (marked "Удахгүй" until the question bank is imported). Progress bar `N / 800`.                              |
| `/simulation`     | 20 categories × 40 lessons. First lesson of every category is open; passing a lesson opens the next. Passed = green, next = glowing, locked = lock icon.                                                |
| `/simulation/[n]` | First-person 3D drive with hands on the wheel. Briefing → drive → result. A pass is saved to Supabase and the "next lesson" button appears.                                                             |

### Driving core (`src/app/simulation/[lesson]/_lib/`)

- `vehicle.ts` — dynamic bicycle model: tire cornering stiffness with grip limit, 1.8 L engine torque
  curve, 5-speed automatic, reverse, drag, rolling resistance, brakes, handbrake (rear grip loss),
  speed-sensitive steering, kinematic model below 2.5 m/s. Fixed 120 Hz steps.
  Checked: 0–100 km/h 11.6 s, 100–0 braking ≈ 41 m, ~0.93 g max cornering, no creep when braked.
- `scenarios.ts` — 5 templates (speed limit, stop sign, traffic light, pedestrian crossing, oncoming
  traffic) spread over the 800 lessons by category; difficulty rises inside each category.
- `rules.ts` — rule checker: off-road, centre line, collisions, speeding (> limit + 3 km/h for 1 s),
  no full stop at STOP, red light, not yielding at the zebra, time limit.
- `world.ts` — pedestrian, traffic light and oncoming cars as functions of time, so the picture and
  the rules always agree. Light turns yellow → red as you approach (can't be "waited out").
- Verified with scripted drivers: careful driving passes all 5 templates, reckless driving fails each
  for the right reason.

### Cockpit (`_components/`)

`Cockpit` (dashboard, A-pillars, bonnet, mirror, windscreen), `SteeringWheel` (turns 15:1 with the front
wheels), `DriverHand` ×2 gripping at 9 and 3, `DriverArms` (two-bone IK, elbows bend as you steer),
`Speedometer` (analogue needle), body pitch/roll under braking and cornering.

Controls: W/S or ↑/↓ = gas/brake, A/D or ←/→ = steer, Space = handbrake, R = drive/reverse.
Any gamepad or USB steering wheel works too (axis 0 = steer, triggers = pedals).

### Data

- `src/db/schema.ts` — `lesson_progress` (user, lesson, best time) and `questions` (empty for now).
- `src/lib/progress.ts` — read/save progress, every DB call in try/catch.
- `recordPass` server action — zod-validated, `userId` from Clerk `auth()`, unlock re-checked on the server.

### Calls Claude made (check these)

- Background is rendered live in three.js instead of a video file (no licence issues, tiny download).
- 20 category names are a **draft** in `src/lib/lessons.ts` — replace with the official chapter names.
- UI is **bordered** everywhere (changed on request): thin light outlines, rounded corners, dark
  frosted-glass panels over full-bleed 3D scenes. Shared classes in `src/lib/ui.ts`.
- Left-hand-drive car, traffic on the right.
- Added `.prettierrc`, `typecheck`/`format`/`db:push` scripts, and `!.env.example` in `.gitignore`.

### Not done yet

- **Clerk keys** — the app needs the team's keys in `.env.local` before any page opens. Not yet
  viewed in a browser for this reason.
- **800 тест question mode** — the source site's `g-02-02` folder has ~50–59 questions, its index pages
  return 403, and the pages block copying. Get permission/another source before importing.
- `drizzle-kit push` not run (needs `DATABASE_URL`; schema change must be announced to the team first).
- Husky/lint-staged, CI workflow, `max-lines` ESLint rule (platform owner's area).
- This branch is far over the 300-line PR limit — split before opening PRs (see below).

### Suggested PR split

1. `chore`: prettier, scripts, `.env.example`, Drizzle schema + `src/db`, `src/lib/lessons.ts`, `progress.ts`
2. `feat`: driving core `_lib/` (vehicle, scenarios, rules, world, session)
3. `feat`: cockpit + hands + scene components
4. `feat`: lesson page, HUD, briefing, result, `recordPass`
5. `feat`: `/simulation` level map
6. `feat`: Clerk proxy, login page, menu, driving backdrop

## 2026-12-08 — background, performance, cockpit fixes

- New login/menu background: golden-hour steppe, layered mountain ranges, sun, instanced trees,
  gers and power poles, dust streaks, extruded low-poly hatchback (`src/components/scene/`).
  Interactive: move = steer, drag = orbit camera, scroll = speed (camera FOV widens), click = repaint.
- Performance: cheap gradient sky instead of the scattering `Sky` shader, Lambert materials,
  instanced props/markings, no blur over the 3D, `PerformanceMonitor` lowers resolution (and turns
  shadows off in lessons) when FPS drops.
- Measured on the dev machine: Chrome renders with **"Microsoft Basic Render Driver"** (no GPU
  driver → software rendering). Even a page without 3D only reaches ~44 fps there. Fix on that PC:
  install the graphics driver / enable "Use graphics acceleration when available" in Chrome.
- Cockpit: skin-coloured hands (visible on the dark wheel), slimmer IK arms, thinner A-pillars, small
  mirror, light headliner. Hands follow the wheel ~50°, then it slides through.
- Steering is now speed-sensitive (full lock when parking, a few degrees at highway speed).
- Clerk card border uses inline styles so Clerk's CSS cannot remove it.
- `DIRECT_URL` (optional, session pooler / port 5432) is used by `drizzle-kit` for migrations.
- Database: password was reset by the user; connection works (PostgreSQL 17).

## 2026-12-08 — game-style UI (reference: a Dribbble "gaming universe" shot)

- Every screen sits inside `GameFrame`: one big rounded frame with a glowing volt-green → sun-yellow
  gradient border on black (`src/components/game/`).
- `GameNav`: logo badge, pill links (active one outlined in volt), actions on the right.
- Chunky Nunito Black display headlines with a gradient second line; gradient pill CTA + round arrow
  bubble (`CtaLink`), outlined secondary pills, hint chips.
- Clerk card: gradient border (padding-box/border-box trick), gradient primary button.
- Level map: next lesson = glowing gradient tile, passed = volt outline, locked = faint.
- Lesson: 3D view inside the frame; HUD speed in volt, gear in sun; briefing/result restyled.
- Theme tokens: `--color-volt`, `--color-sun`, `--font-display` in `globals.css`; classes in `src/lib/ui.ts`.

## 2026-12-08 — database live

- `drizzle.config.ts` now loads `.env.local` itself (drizzle-kit doesn't read Next env files).
- `npm run db:push` run with the user's OK → tables `lesson_progress` and `questions` created in the
  team Supabase project. (Team rule says push after merge + announce in chat — done early for local testing;
  tell the team.)
- Verified end to end in the browser: drove lesson 1 to the finish → "Тэнцлээ", "Хадгалагдлаа",
  lesson map shows lesson 1 passed (1/40) and lesson 2 unlocked.

## 2026-12-08 — realism pass (photo environment, new cabin, real hands, mirrors, sound)

Assets (see `public/CREDITS.md`): Poly Haven CC0 HDRI + asphalt/grass PBR textures; MIT WebXR rigged
hand models. Downloaded with the user's OK.

- **Environment** (`src/components/scene/`): `SkyAndSun` (HDRI sky that also lights PBR materials),
  `Terrain` (displaced, textured steppe, flat by the road), `SteppeScatter` (rocks, birch groves, gers),
  `Ger` (lathe-modelled felt wall + roof), `RoadsideFurniture` (delineator posts, wooden power line with
  sagging wires), textured asphalt + gravel shoulders. Old gradient sky / mountains / cone trees removed.
- **Login/menu background** uses the same sky, terrain and props; asphalt and grass textures scroll
  with the car (`controls.distance`, `scrollSurface`). Car paint is now PBR.
- **Cabin**: moulded dashboard and bonnet (`cabinShapes.ts`), shared PBR cabin materials, vents, centre
  screen, console + gear lever, door panels, slim A-pillars, wipers, side mirrors.
  Instrument cluster with tachometer + speedometer needles and a live gear/time LCD.
- **Real hands** (`RiggedHand` + `_lib/handPose.ts`): skinned WebXR hand models, each finger joint
  curled around the rim at load time, thumb along the rim; arm IK attaches at the wrist.
- **3 live mirrors at the top** (`TopMirrors`): left wing, rear-view, right wing. One mirror camera
  renders per frame (each refreshes every 3rd frame), mirrored like real glass.
- **Look around with the mouse** (`useHeadLook`): screen edge = look out the side window.
- **Sound** (`useEngineSound` + `engineSynth`): 4-cylinder firing pulses pitched by rpm through a
  throttle-opened low-pass, plus tyre rumble with speed. M = mute.
- Fine road vibration in the cabin at speed.

Next (agreed with the user): the user downloads a free car-with-interior glTF from Sketchfab into
`public/models/car/`; Claude replaces the code-built cabin with it, drives its steering-wheel node,
puts the hands on it, and adds a C-key chase view of the same car.

## 2026-12-08 — real car, real hands, chase view

User picked "real hands + real car". Downloaded with the user's OK: WebXR generic hands (MIT) and
Khronos **CarConcept** (CC BY 4.0, 11.8 MB, credit in `public/CREDITS.md` — keep it).

- **The player's car is now a real model** (`RealCar`, `src/components/scene/carModel.ts`): full
  interior (dash, yoke, seats, doors, pedals), steering column turns with the physics (15:1), front
  wheels steer, all wheels roll (`carWheels.ts`). Glass uses plain transparency (no transmission pass).
  It is a centre-seat concept car, so the driver sits in the middle (`_lib/carLayout.ts`).
- Rigged hands grip the yoke; arms (IK) reach them; push-pull limit ~50°.
- **C = chase view** (`ChaseCamera`): third-person camera behind the car, mouse swings it around.
  A seated driver (suit + helmet, `DriverBody`) is shown from outside.
- Mirror cameras moved to the car's real wing mirrors / cabin — mirrors now show the car's own flanks.
- Login/menu background and oncoming traffic use the same car (`ConceptCar`, click = repaint).
- Removed the code-built cabin (CabinShell, Dashboard, InstrumentCluster, SteeringWheel, SleekCar…).
- Rules: car size updated to 4.36 m × 2.0 m.

Known: first load parses an 11.8 MB model — slow on this PC's software renderer (no GPU driver).
Possible next steps: compress the model (meshopt/webp, ~3 MB), a rigged human driver from Mixamo.
