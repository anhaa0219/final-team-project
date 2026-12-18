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
- Portrait is playable: the "rotate your phone" card that covered the view is gone.
- Touch targets are at least 44×44 px. All buttons `touch-action: none`, `select-none`.
- Belt off → the belt button pulses red (mobile version of `BeltWarning`).

### Quality

`DriveCanvas` gets an optional `quality` prop: `'auto'` (today's `PerformanceMonitor` behaviour) or
a fixed level `0 | 1 | 2`. The session components keep the choice in `useState`.

## PR4–PR6: easy on every phone (`feat/mobile-polish` → two follow-up branches)

Goal: a first-time player on any phone (320 px iPhone SE to a 13" iPad) can pass a lesson without
reading anything, and the page never zooms, scrolls, selects text or opens a callout mid-drive.

### What phone driving games do (research)

- Offer **several steering schemes** and let the player pick: left/right **buttons**, a
  **virtual wheel** and **tilt**. Studies found the choice of scheme does not change results much,
  so the easiest one should be the default.
- **Auto-accelerate** is the norm on phones: it frees a thumb for braking and steering, and holding
  a finger on the gas all the time feels bad. Make it optional.
- **Tilt** needs a dead zone, a cap and a clear way to turn it off; some players find it twitchy.
  On iPhone it needs `DeviceOrientationEvent.requestPermission()` from a tap.
- **Left-handed (mirrored) layout** is a standard setting.
- Two thumbs, controls in the bottom corners (the thumb zones); rarely used switches go to the top.
- Sources: Codemasters F1 Mobile control FAQ, Feral GRID Autosport iOS controls FAQ, Pocket Gamer
  on Asphalt 9 controls, The Race on mobile racing, MDN `requestPermission`, Can I Use.

### PR4 — works on every phone (`feat/mobile-polish`)

| Problem                                                        | Fix                                                                                                           |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| iPad / big tablets (> 1200 px) get the desktop UI              | phone UI = `(hover: none) and (pointer: coarse)`, any width                                                   |
| 320–360 px screens: wheel + pedals don't fit                   | control sizes scale with `vmin` (`clamp(56px, 19vmin, 112px)`)                                                |
| 320 px: top buttons overlap the HUD                            | portrait: gear selector is a column on the right; landscape: a row                                            |
| double-tap zoom, pinch zoom while steering                     | game route viewport `maximumScale: 1`, `touch-action` on every control                                        |
| long-press callout, text selection, blue tap flash             | `.touch-game` class: `-webkit-touch-callout: none`, `user-select: none`, no tap colour, `contextmenu` blocked |
| pull-to-refresh / rubber-band scroll                           | `overscroll-behavior: none` on the game frame                                                                 |
| screen dims and locks during a lesson                          | Screen Wake Lock while driving (where supported), released on pause / end                                     |
| weak Android GPUs heat up                                      | start at low quality when `deviceMemory ≤ 4` or `hardwareConcurrency ≤ 4`                                     |
| short landscape: top of the briefing / result card unreachable | overlays use `items-center-safe` + `overscroll-contain`, so they scroll from the top                          |

### PR5 — control settings (`feat/mobile-controls`)

A ⚙ button opens a small sheet. Choices are saved in `localStorage` (checked with zod on read):

| Setting      | Options                                                                  | Default |
| ------------ | ------------------------------------------------------------------------ | ------- |
| Жолоо        | Товч (◀ ▶) · Хүрд · Хазайлт (tilt)                                       | Товч    |
| Гар          | Баруун · Зүүн (mirrors the bottom row)                                   | Баруун  |
| Чичиргээ     | Асаах · Унтраах (Android only)                                           | Асаах   |
| Чанар        | Авто · Бага · Дунд · Өндөр                                               | Авто    |
| Бүтэн дэлгэц | ⛶ only where `document.fullscreenEnabled` (iPhone has no Fullscreen API) | —       |

The quality button moves into the sheet, so the top row is ⛓ · ◐ · 📷 · ⚙.

### PR6 — assists (`feat/mobile-assists`)

- **Авто хурд** (default on): with no pedal pressed and the gear in D, the car speeds up gently to
  `min(limit − 10, 40)` km/h; braking always wins. GAS still works for more speed. Pure helper
  `cruiseThrottle(speed, target)` in `_lib/assist.ts`, applied inside `useDrivingInput.read()`.
- **Tilt steering:** `deviceorientation`, read as gravity in the screen plane (turned by
  `screen.orientation.angle`), so it stays smooth where raw `gamma` / `beta` jump (upright phone,
  landscape passing vertical); 3° dead zone, full lock at 25°. Asks permission on iPhone from the
  settings tap and again from a tap on the tilt box (after a reload); if refused, a line says why.
  The tilt box is a "recentre" button. Rotating the phone stops steering for 600 ms, then the
  average of 5 readings becomes straight ahead (`docs/design/phone-fixes.md` #8).

Out of scope: haptics on iPhone (Safari has no Vibration API), gamepad layout editor, mirrors off on
low quality (follow-up).

## PR7 — game-style layout (`feat/mobile-layout`)

The user asked for the phone screen to be arranged like a phone parking/driving game they sent as
a reference: a full-bleed 3D view with translucent controls on top and no cards over the road. We
copy the **arrangement and feel only**; every icon is drawn by us (`MobileIcon`), and no art,
logos or labels from that game are reused.

```
┌───────────────────────────────────────────────────────────────┐
│ 38 км/ц (60)                ⛓ Бүсээ зүүнэ үү        ⚙   📷  │
│ ◀   ⚠   ▶                                                     │
│ 💡  ⛓                                               ┌─┐       │
│                                                    │P│       │
│                                                    │R│ lever │
│                                                    │N│       │
│   ╭──────╮                                         │D│       │
│  ( wheel  )          ╭ speedo ╮  [A]          ┌──┐ └─┐┌──┐  │
│   ╰──────╯           ╰  D2   ╯              │BR│   │GAS│  │
└───────────────────────────────────────────────────────────────┘
```

| Spot          | What                                                                     |
| ------------- | ------------------------------------------------------------------------ |
| top-left      | speed readout + limit, then big ◀ ⚠ ▶ arrows, then headlights and belt   |
| top-centre    | belt reminder line while the belt is off (text only, no card)            |
| top-right     | ⚙ settings and 📷 camera                                                 |
| right         | vertical P / R / N / D lever above the pedals; tap a letter              |
| bottom-left   | steering: big translucent wheel (default now), ◀ ▶ buttons or tilt       |
| bottom-centre | small analogue speedometer with the gear letter; Авто хурд toggle [A]    |
| bottom-right  | brake (shorter, left) and gas (taller, right), ribbed translucent pedals |

- **Wheel becomes the default** steering, as in the reference. It now turns by dragging around its
  centre (like a real wheel), ±120° = full lock, and springs back on release. ◀ ▶ buttons and tilt
  stay in ⚙.
- Everything is translucent (`bg-black/25`, white icons with a soft shadow) and sized from
  `--ctl`, so 568×320 phones and tablets both work.
- Left-handed setting mirrors the bottom row: wheel right, pedals + lever left.
- **Portrait** keeps the same pieces; the speedometer hides (the readout shows the speed) so the
  wheel and pedals fit 320 px.
- `MobileDrivingHud` becomes the plain readout inside the controls; the sessions stop rendering it.
- `MobileCabinPanel` and `MobileGearSelector` are replaced by `MobileGearLever` and the corner
  groups.

## PR8 — after the first play test

The user asked for these changes after trying PR7 on a phone:

- **Lights and belt move to the right**, under ⚙ and camera (a 2 × 2 block, top right).
- **The signals get smaller** (normal 44 px buttons) and move to the **top centre, above the
  rear-view mirror**. In portrait they sit one block lower, below the right-hand buttons.
- **The gear lever slides.** Put a finger on it and slide up or down like a real stick. Each gear
  it passes is asked for in turn. On release the knob shows the real gear, because P, R and D
  only change when stopped. Taps no longer change gear. Keyboard: ↑ ↓ on the focused lever.
- "Бүсээ зүүнэ үү" moves under the speed readout.
