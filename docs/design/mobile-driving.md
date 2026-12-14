# Mobile driving

## Current implementation

- `DrivingSession` and `LevelSession` share `useDrive`; mobile UI is layered over the existing vehicle/session pipeline.
- `useMobileViewport` detects coarse-pointer screens and orientation. `GameFrame` uses the dynamic viewport; overlays honor safe-area insets.
- Mobile rendering starts at medium quality, caps DPR, disables shadows, and adapts quality using `PerformanceMonitor`. Desktop quality defaults are unchanged.
- `MobileDrivingHud` reads the existing `HudStore` for speed, gear, RPM, elapsed time, speed limit, and active signal. Its camera, signal, direction, pause, and retry actions call existing simulation state.
- Steering, accelerator, and brake remain held pointer controls. Pointer cancellation, capture loss, blur, hidden tabs, session completion, and restart clear their live input.
- Desktop keyboard and gamepad input remain supported and can be combined with touch input.

## Supported gear and quality controls

- The vehicle supports reverse and automatic forward gears (`R` and `D1`–`D5`); it has no park or neutral state. Direction changes are rejected above the vehicle's stop threshold.
- Turn signals use the existing cabin state and lesson scoring rules.
- Camera switching uses the existing cockpit/chase camera.
- Mobile quality is automatically adjusted by the renderer. There is no user-facing quality selector; manual selection is deferred until the renderer exposes a stable user preference.

## Premium mobile polish

- Keep the road dominant while prioritizing landscape without locking portrait users out; retain portrait menus, briefings, and results.
- Size existing controls from the visual viewport, respect safe areas, and use an in-app retry confirmation. Pausing freezes session time and idles the renderer.
- Preserve real simulation actions, physics, and desktop renderer defaults; validate control fit and touch targets at the requested phone, landscape, and tablet sizes.
