# Phone fixes (after the 2026-12-18 phone play test)

Goal: the game is good to play on a phone held **upright or sideways**. Found by playing at phone
sizes in Chrome (touch emulated) and by four code audits. Desktop play must not change.

Out of scope: new controls, new 3D assets, judge rules, moving the turn signals (they sit above
the wheel on purpose: `0c9c9d8`).

## What is wrong (root causes)

| #   | Problem                                                                                                           | Root cause                                                                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Upright: the road is a thin slice (35° across in the cockpit, 26° in chase; ~98° on a computer)                   | three.js keeps the **vertical** fov (`Cockpit` 70°, `ChaseCamera` 55°), so a tall screen loses the sides                                        |
| 2   | Sideways: desktop padding and 36 px round corners eat 13 % of a 340 px tall screen                                | `GameFrame` switches padding on **width** (`sm:` / `md:`), and a sideways phone is wide                                                         |
| 3   | Sideways: controls sit 22 px further in than the notch needs                                                      | `env(safe-area-inset-*)` is measured from the screen edge, but the controls live inside the frame                                               |
| 4   | Sideways: controls sized for a taller screen than the one you see                                                 | `19vmin` / `38vh` use the screen with the browser bars hidden; the page never scrolls, so the bars never hide (`dvmin` / `dvh` is what is seen) |
| 5   | Sideways parking: the 360° picture covers the gear lever's P                                                      | its height comes from #4 and the frame from #2                                                                                                  |
| 6   | The picture turns blurry and short-sighted ~12 s into every drive, even on fast phones and computers              | drei `PerformanceMonitor` counts every step up as a "flip", even at the top; after 5 it calls `onFallback` → quality 0 for good                 |
| 7   | A tap on the road swings the cockpit head / chase camera, and it stays swung                                      | `useHeadLook` / `ChaseCamera` follow R3F's `pointer`, which a touch moves and nothing resets                                                    |
| 8   | Tilt: full lock near upright, swerve after rotating, dead after an iPhone reload                                  | raw `beta` / `gamma`; old axis used while rotating; motion permission only asked in ⚙                                                           |
| 9   | Wheel goes dead after over-turning; ⚙ does not pause the drive                                                    | `turned` has no limit; the sheet does not call `setPaused`                                                                                      |
| 10  | Briefing / result cards ~950 px tall sideways, Start 3 screens down; back button over the card on notched iPhones | `LevelBriefing` / `LevelResult` have no short-screen layout; `CLEAR_OF_BACK` uses a fixed `pl-16`                                               |
| 11  | Tests, level map, login, menu: cut off or buried sideways; answer circles overflow at 320 px                      | fixed heights, `touch-none` picture blocks scroll, car picker before levels, 15 MB loader over the login                                        |

## The fixes

- **Camera fits the screen** (`_lib/fitFov.ts`): on screens taller than wide, widen the vertical fov
  until the width sees the base angle again (cap 105°); on very wide screens, keep the view at most
  115° across. Desktop (aspect 1–2.2) is unchanged.
- **Sideways phones (`tiny:`, height ≤ 480 px) drop the frame on the drive screen** (`GameFrame`
  `isFullBleed`); other screens keep it, tighter and clear of the notch.
- **`dvmin` / `dvh`** for the control size and the parking picture.
- **Upright phones start in the chase view**, set higher (2.9 m) and looking 6 m ahead. Measured on
  the car models: the bonnet edge is only 7.8° below the driver's eye and the roof 19.7° above, so
  in the cockpit a tall screen is mostly roof and dashboard however wide the fov. The camera
  button still switches, and the player's choice is kept on retry.
- **The phone parking picture moves to the top corner away from the gear lever** (top left, or
  top right for left-handed players); shorter on short upright screens.
- **Phones ignore the pointer for head look and the chase orbit** (thumbs are for the controls).
- **Quality never falls to "low" for good**: no fallback, a phone frame cap of 60 fps, sharper dpr.
- **Touch input**: tilt from gravity in the screen plane, re-centre after rotation, permission on
  the first tap; wheel clamped to full lock; ⚙ pauses the drive.
- **Short-screen layouts** for the lesson cards, tests, level map and login.
