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
