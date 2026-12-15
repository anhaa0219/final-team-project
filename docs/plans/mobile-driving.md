# Mobile driving — plan (PR3)

Design: `docs/design/mobile-driving.md`. PR1 and PR2 are already on `main`; this plan covers PR3
on branch `taiv1`. Every file stays ≤ 350 lines, no `any`, components in the route's `_components`.

## Tasks

1. **Gearbox logic** — `_lib/gearbox.ts` (new): `Selector`, `selectorInput()`, `canSelect()`.
   `_lib/session.ts`: `selector` field (starts `D`), `selectGear()`, input passes through
   `selectorInput()`; `shiftDirection()` keeps the selector in step.
   Check: `_lib/gearbox.test.ts` — P holds the car, N ignores gas, R refused while moving,
   R → D when stopped.
2. **Input + HUD wiring** — `_hooks/useDrivingInput.ts`: `pressCabinKey`, `requestSelector`,
   `consumeSelector`. `_lib/hudStore.ts`: `selector`. `_components/PlayerCar.tsx`: apply the
   requested selector each frame, write it to the HUD. `_hooks/useDrive.ts`: `toggleView()`.
   Check: desktop keys still work (R, Q, E, B, C).
3. **Mobile controls UI** — new `MobileDriveControls`, `MobileCabinPanel`, `MobileGearSelector`,
   `MobileSignalButtons`; `MobileDrivingHud` shows the selector and a belt reminder;
   `DriveCanvas` takes `quality`. Both sessions render `MobileDriveControls`.
   Check: 390×844 portrait and a phone landscape (740×360) in the browser — buckle, D, gas, steer, brake,
   signal, camera, quality; finish lesson 3 "Гэрлэн дохио".
4. **Gate** — `npm run lint && npm run typecheck && npm test && npm run build`.

## Size

About 640 changed lines in total (≈130 docs, ≈55 tests, ≈450 code), over the 300-line PR rule.
If the team wants it split: PR3a = docs + tasks 1–2 (gearbox, session, input, HUD, `PlayerCar`,
`useDrive`, `pointerCapture`; no visible change on phones), PR3b = task 3 (the mobile UI).

# Plan — PR4 to PR6 (polish)

Stacked branches: `feat/mobile-polish` (from `taiv1`) → `feat/mobile-controls` → `feat/mobile-assists`.
Each is one commit and one PR, merged in order.

## PR4 — `feat/mobile-polish`

1. `useMobileViewport`: phone UI on `(hover: none) and (pointer: coarse)`.
2. `MobileDriveControls`, `PedalControls`, `SteeringWheelControl`: sizes from `--ctl`
   (`clamp(56px, 19vmin, 112px)`); gear column in portrait, row in landscape.
3. `globals.css`: `.touch-game`; sessions add it and block `contextmenu` on phones.
4. `[lesson]/page.tsx`: `export const viewport` with `maximumScale: 1`.
5. `_hooks/useWakeLock.ts` (new), used by `MobileDriveControls` while driving. Briefing / result
   overlays: `items-center-safe` so short landscape screens can scroll to the top.
6. `DriveCanvas`: low start quality on weak devices.
   Check: 320×568, 360×740, 390×844, 430×932, 740×360 landscape, 820×1180 tablet — nothing overlaps.

## PR5 — `feat/mobile-controls`

1. `_lib/mobileSettings.ts` (zod schema, defaults, load/save) + `_hooks/useMobileSettings.ts`
   (`useSyncExternalStore` over `localStorage`).
2. `MobileSettingsSheet.tsx` (with ⛶ fullscreen where allowed), `MobileSteerButtons.tsx` (◀ ▶ hold),
   mirror layout, `vibrate()` on button press.
   Check: each steering mode moves the car; settings survive a reload.

## PR6 — `feat/mobile-assists`

1. `_lib/assist.ts` + `assist.test.ts`: `cruiseThrottle`, `cruiseTarget`.
2. `useDrivingInput`: `setCruise(target | null)`, `read(dt, speedKmh)`; `PlayerCar` passes speed.
3. `_hooks/useTiltSteering.ts` + "Хазайлт" option.
   Check: lesson 3 passes with only the brake pedal; tilt moves the wheel with synthetic events.

Gate for every PR: `npm run lint && npm run typecheck && npm test && npm run build`.

# Plan — PR7 game-style layout (`feat/mobile-layout`, stacked on `feat/mobile-assists`)

1. `MobileIcon.tsx`: our own SVG icons (settings, camera, headlight, belt, hazard, arrows).
2. `MobileSpeedometer.tsx` (SVG gauge + gear letter), `MobileGearLever.tsx` (P/R/N/D column).
3. Restyle `MobileTouchButton`, `MobileSignalButtons`, `PedalControls` (translucent, ribbed);
   `SteeringWheelControl` drawn as a wheel and turned by angle.
4. `MobileDriveControls`: new arrangement; `MobileDrivingHud` → readout without a card;
   sessions stop rendering the HUD separately; delete `MobileCabinPanel`, `MobileGearSelector`.
5. Default steering → wheel (`mobileSettings.ts` + test).
   Check: 568×320, 740×360, 844×390, 932×430 landscape and 390×844 portrait have no overlaps;
   lesson 3 passes by touch only; lint, typecheck, tests, build.
