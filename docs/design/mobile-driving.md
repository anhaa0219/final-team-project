# Mobile driving PR1 (foundation)

## Scope (PR1 only)
- Mobile foundation on latest `main` simulation architecture (`DrivingSession` + `LevelSession`).
- No PR2/PR3: no touch steering/pedals, no gear/signal/camera/quality controls, no vehicle/input logic changes.

## Architecture
- `useMobileViewport.ts`: SSR-safe `useSyncExternalStore` media-query detection (`pointer: coarse` + `max-width: 1200px`, portrait). Handles resize/orientation changes; cleans listeners.
- `DriveCanvas.tsx`: keeps desktop quality path; mobile uses separate quality state, lower DPR cap (`0.75/1/1.25`), shadows off, antialias by quality. `touch-action: none` only on canvas wrapper when mobile.
- `Briefing.tsx` / `ResultPanel.tsx` / `LevelBriefing.tsx` / `LevelResult.tsx`: responsive spacing/typography, safe-area padding, scrollable overlays; existing actions/content preserved.
- `MobileDrivingHud.tsx`: display-only overlay. Reads existing `HudStore` snapshot (`speedKmh`, `gear`, `rpm`, `timeSeconds`, `limitKmh`) and shows portrait hint. No new simulation state/mutations.
- `DrivingSession.tsx` / `LevelSession.tsx`: minimal wiring to show mobile HUD on mobile viewport; desktop HUD unchanged.

## Boundaries / next
- PR2: touch steering + pedals, pointer capture/cancel/blur/visibility cleanup.
- PR3: P/R/N/D, signals, camera/quality UI, vehicle-mode integration.
