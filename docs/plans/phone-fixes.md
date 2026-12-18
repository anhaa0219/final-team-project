# Plan: phone fixes

Design: `docs/design/phone-fixes.md`. Built as five parts (each under 300 lines, on its own
branch from `main`), then shipped as **one commit on `Ankh`**, as the owner asked (2026-12-18).
The parts touch different files (shared ones are split by line and named below).

| PR  | Branch                     | Fixes (design #)         | Files                                                                                                                                                                                                                                |
| --- | -------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `fix/phone-drive-view`     | 1–5, 7, 10 (back button) | `_lib/fitFov.ts` (+ test), `Cockpit`, `ChaseCamera`, `useHeadLook`, `useDrive` (start view), `GameFrame`, `LessonFeature`, `MobileDriveControls` (`--ctl` + lever-stack lines only), `ParkingAssist`, `_lib/safeArea.ts`, these docs |
| 2   | `fix/phone-render-quality` | 6                        | `DriveCanvas`, `RenderTuning` (frame cap), `_lib/renderTiers.ts` (+ test), `_lib/inView.ts` (+ test), `CarMirrors`                                                                                                                   |
| 3   | `fix/phone-touch-input`    | 8, 9                     | `_lib/assist.ts` (+ test), `useTiltSteering`, `MobileTiltControl`, `SteeringWheelControl`, `MobileDriveControls` (⚙ pause only), `LevelSession`, `DrivingSession`, `useEngineSound`, `docs/design/mobile-driving.md` (tilt)          |
| 4   | `fix/phone-lesson-cards`   | 10 (cards)               | `LevelBriefing`, `LevelResult`, `Briefing`, `ResultPanel`, `ExitPrompt`, `CoveredQuestions`, `RouteSketch`                                                                                                                           |
| 5   | `fix/phone-pages`          | 11                       | `tests/**`, `simulation/page.tsx` + `simulation/_components/**`, login (`_features/LoginFeature`, sign-in panel), `FeedbackButton` / `FeedbackForm`, `MobileMenu`, `GameNav`, menu backdrop loader                                   |

## How to check each PR

- `npm run lint && npm run typecheck && npm test && npm run build` pass.
- Chrome, touch emulated, at **390×844, 360×740, 320×568 upright** and **844×390, 844×340, 667×340,
  568×320 sideways**: nothing overlaps, nothing is cut off, Start / retry reachable.
- PR 1: the cockpit shows both windscreen pillars upright; desktop 1440×900 looks the same as before.
- PR 2: quality stays at medium/high on a smooth device for 60 s (no drop to low).
- PR 3: tilt steers smoothly through upright; rotating mid-drive does not swerve.
