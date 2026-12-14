# Mobile driving

Goal: a player on a phone (portrait 390×844 or landscape) can open `/simulation/<n>`, start the
lesson and finish it with touch only — buckle the belt, steer, accelerate, brake, change gear, signal
and switch the camera. Desktop keyboard / gamepad play stays exactly as it is.

Out of scope: tilt (gyro) steering, haptics, head-look by touch, a separate mobile route, new 3D
assets, any change to the judge rules.

## Status

| Part | What                                                                                 | Where     |
| ---- | ------------------------------------------------------------------------------------ | --------- |
| PR1  | Foundation: `useMobileViewport`, display-only `MobileDrivingHud`, mobile DPR caps    | on `main` |
| PR2  | Touch wheel (`SteeringWheelControl`) + gas/brake (`PedalControls`), pointer capture, | on `main` |
|      | cleanup on cancel / lost capture / blur / visibility change                          |           |
| PR3  | Gear P/R/N/D, signals, hazard, belt, lights, camera and quality controls on mobile,  | `taiv1`   |
|      | wired into the vehicle; portrait made playable                                       |           |

## PR1 + PR2 (already built)

- `useMobileViewport.ts`: SSR-safe `useSyncExternalStore` media query
  (`pointer: coarse` + `max-width: 1200px`, orientation). Cleans up its listeners.
- `DriveCanvas.tsx`: mobile has its own quality level, lower DPR cap (`0.75 / 1 / 1.25`), no shadows,
  `touch-action: none` on the canvas wrapper.
- `MobileDrivingHud.tsx`: speed, limit, gear, rpm, time from the existing `HudStore`.
- `SteeringWheelControl.tsx`: drag left/right on the wheel → `input.setTouchSteer(-1..1)`.
- `PedalControls.tsx`: hold GAS / BRAKE → `input.setTouchThrottle / setTouchBrake`.
- `useDrivingInput.ts`: touch values merge with keyboard; blur and hidden tab clear everything.

## PR3 (this branch)

### Gear selector P / R / N / D

The car model (`vehicle.ts`) only knows forward (`gear 1..5`, automatic) and reverse (`gear -1`).
A selector sits on top of it, in the session, as plain logic (`_lib/gearbox.ts`):

| Selector | Effect on the car                                                     |
| -------- | --------------------------------------------------------------------- |
| `P`      | gas does nothing, the car is held (full brake)                        |
| `R`      | `gear = -1` (only when the car is almost stopped, like today's R key) |
| `N`      | gas does nothing, the car rolls freely                                |
| `D`      | forward, automatic gears                                              |

- Every session **starts in `D`**, so desktop play is unchanged. The desktop `R` key keeps toggling
  D ↔ R and now also updates the selector.
- Changing to `R` or `D` (from any position) is refused while the car moves faster than
  0.3 m/s — the same rule `selectDirection` already uses. `P` is also refused while moving. `N` is
  always allowed.
- The HUD snapshot gets a `selector` field; both HUDs show `P`, `R`, `N` or `D<gear>`.

### Touch cabin controls

`InputReader` gets two queue methods, so buttons go through the same path as the keyboard:

- `pressCabinKey(key: CabinKey)` — the same queue the Q / E / H / L / B keys fill.
- `requestSelector(selector)` + `consumeSelector()` — read once per frame by `PlayerCar`.

`useDrive` exposes `toggleView()` (the `C` key calls the same thing).

### Mobile layout

```
┌──────────────────────────────────────────┐
│ [62 км/ц  D2]            [⛓][◐][📷][HQ] │  ← HUD left, cabin buttons right (top)
│                          [P][R][N][D]    │  ← gear column/row
│                                          │
│                3D view                   │
│ (belt reminder pulses on the ⛓ button)   │
│ [◀]  [⚠]  [▶]                            │  ← signals, above the wheel
│ ( wheel )                 [BRAKE] [GAS]  │
└──────────────────────────────────────────┘
```

- `MobileDriveControls.tsx` composes everything for both `DrivingSession` and `LevelSession`.
- `MobileTouchButton.tsx`: the shared 44 px glass button.
- `MobileCabinPanel.tsx`: belt, lights, camera, quality (`Авто → Бага → Дунд → Өндөр`) buttons.
- `MobileGearSelector.tsx`: four buttons, the active one is lit.
- `MobileSignalButtons.tsx`: left, hazard, right; lit and blinking like the dash lamps.
- Portrait no longer blocks the view with a "rotate your phone" card: the controls fit a 390 px
  wide screen, and the "rotate your phone" card is gone.
- Touch targets are at least 44×44 px. All buttons `touch-action: none`, `select-none`.
- Belt off → the belt button pulses red (mobile version of `BeltWarning`).

### Quality

`DriveCanvas` gets an optional `quality` prop: `'auto'` (today's `PerformanceMonitor` behaviour) or
a fixed level `0 | 1 | 2`. The session components keep the choice in `useState`.
