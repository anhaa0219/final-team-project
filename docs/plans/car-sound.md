# Car sound — plan

**Goal:** each car sounds like its real kind: two hybrids (Prius-like) and one petrol sedan.

**Architecture:** `powertrain.ts` (pure) turns speed + pedal into engine on/off, rpm and gear. `PlayerCar`
steps it each frame into the session; the HUD and the sound hook read it. `vehicle.ts` is untouched.

**Spec:** `docs/design/car-sound.md`

## Global constraints

- Physics and level results unchanged. No new npm packages. Files ≤ 350 lines, no `any`.
- A failed sound download never stops the drive. Only the chosen car's two files load.

## Review focus

- Short pedal lift (< 0.8 s): the hybrid engine must not stop and restart.
- Steady speed at any pedal position: the sedan must settle in one gear, not hunt.
- Slow device (100 ms frames): rpm stays finite and between 0 and the limit.
- Pedal without seat belt, or in P / N: the car does not move, so the engine must not roar.
- Laptop and phone speakers (nothing under ~150 Hz): the engine is still heard.

### Task 1: Powertrain

**Files:** create `_lib/powertrain.ts`, `_lib/powertrain.test.ts`, `_lib/carSounds.ts`.

**Produces:** `type Powertrain = { engineOn: boolean; rpm: number; gear: number | null; idleSeconds: number }`,
`START_POWERTRAIN`, `stepPowertrain(state, kind: 'hybrid' | 'petrol', { speedMs, throttle }, dt): Powertrain`,
`CAR_SOUNDS: Record<StreetCarModel, CarSound>`.

- [x] Failing tests: hybrid silent when stopped, electric on a gentle start, engine on under power,
      survives a short lift, always on above 70 km/h; petrol idles at 750, 1500–2000 rpm at 40 km/h,
      holds gears longer on full throttle, never hunts; 100 ms frames stay bounded.
- [x] Implement until green (`npm test`).

### Task 2: Session and dashboard

**Files:** modify `_lib/session.ts`, `_lib/hudStore.ts`, `_lib/gearbox.ts`, `_components/PlayerCar.tsx`,
`_components/MobileSpeedometer.tsx`.

- [x] `Session.powertrain`; `session.throttle` becomes the pedal the car really gets (belt, P / N, paused).
- [x] HUD `gear: number | null`; `selectorLabel('D', null)` is `D`, `selectorLabel('D', 3)` is `D3` (tested).

### Task 3: Sound

**Files:** add `public/sounds/car/{four,six}-{low,high}.mp3`; modify `_hooks/engineSynth.ts`,
`_hooks/useEngineSound.ts`, `_hooks/useDrive.ts`, `public/CREDITS.md`.

- [x] Loops cross-fade by rpm, motor whine follows speed, cockpit view is muffled, chase view is clear.
- [x] `npm run lint && npm run typecheck && npm test && npm run build`, then listen in the browser.
