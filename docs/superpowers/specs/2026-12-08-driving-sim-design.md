# 3D driving simulator for the Mongolian 800-question traffic test — design

## Intent

Students preparing for the Mongolian driving licence test can (a) practise the 800 test questions and
(b) drive 3D lessons built on the same rules. Passing a lesson unlocks the next one. The core of the
product is the driving: realistic car physics, a first-person cockpit with the driver's hands on the wheel.

## User flow

1. `/` — bordered (frosted-glass card) Clerk sign-in over a live low-poly 3D scene (a car driving an endless steppe road).
   Signed-in users are sent straight to `/menu` by `src/proxy.ts`.
2. `/menu` — two choices: **800 тест** (question practice) and **800 тест симуляци** (driving lessons).
3. `/simulation` — 800 lessons in 20 categories × 40 lessons. The first lesson of each category is open;
   every other lesson opens when the one before it is passed.
4. `/simulation/[lesson]` — drive the scenario. Pass = reach the finish with no rule violation and no crash.
   The pass is saved in Supabase and the next lesson unlocks.
5. `/tests` — question practice (next PR; needs the question data, see below).

## Approaches considered

| Approach                                          | Trade-off                                                       | Picked  |
| ------------------------------------------------- | --------------------------------------------------------------- | ------- |
| One hand-built 3D scene per question (800 scenes) | Most faithful, impossible for a 4-person team                   | no      |
| **Scenario templates + per-lesson parameters**    | 5 templates now, ~20 later; each lesson = template + difficulty | **yes** |
| Quiz with a static 3D picture per question        | Cheap, but not driving — fails "realistic driving"              | no      |

Physics: custom **dynamic bicycle model** in plain TypeScript (tire cornering stiffness with grip limit,
engine torque curve, 5-speed automatic, drag, rolling resistance, brakes, low-speed kinematic blend),
fixed 120 Hz sub-steps. Chosen over a rigid-body engine (Rapier) because it is deterministic, small,
needs no WASM, and the rule checks need exact speed/position, not stacked-box collisions.

Background "video": rendered live in three.js instead of a downloaded video file — no licence risk,
no large asset, matches the low-poly style. (Claude's call.)

## Scenario templates (first slice)

| Template        | What the student must do                                   | Violation                            |
| --------------- | ---------------------------------------------------------- | ------------------------------------ |
| `speed-limit`   | Drive to the finish under the posted limit                 | over limit for > 1 s                 |
| `stop-sign`     | Full stop (< 1 km/h) before the stop line                  | crossing the line without stopping   |
| `traffic-light` | Wait at red, go on green                                   | crossing the stop line on red        |
| `pedestrian`    | Yield to a pedestrian on the zebra crossing                | entering the crossing while occupied |
| `oncoming`      | Keep right; don't cross the centre line with oncoming cars | crossing the centre line             |

Always: hitting a car/pedestrian or leaving the road fails the lesson. Lessons inside a category get harder
(lower limits, more traffic, shorter green). Traffic drives on the **right**; the car is left-hand drive.

## Data

- `lesson_progress (user_id, lesson_number, best_time_ms, passed_at)` — PK `(user_id, lesson_number)`.
- `questions (number, category, text, image_url, options jsonb, correct_index, source_url)` — schema
  only in this slice.
- `userId` always comes from `auth()` on the server. Unlock rules are re-checked on the server before a
  lesson loads and before a pass is saved (zod-validated server action).

## Open items / risks

- **Question data.** The linked page (`g-02-02`) holds ~50–59 questions, not 800, its index pages return
  403, and the pages actively block copying. Before importing, the team should get the institute's
  permission or a different source. Importer = data-pipeline owner's PR.
- Category names are Claude's draft (20 topics of the traffic rules) — replace with the official ones.
- A pass is reported by the browser, so a determined user could fake it. Acceptable for a study tool.

## Non-goals (this slice)

Rear-view mirror rendering, curved roads/roundabouts, gamepad force-feedback, mobile touch controls.
