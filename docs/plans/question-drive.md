# Симуляци = тест: хэрэгжүүлэх төлөвлөгөө

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended)
> or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Зорилго:** `/simulation`-ийг "Ерөнхий ойлголт"-ын 5 хичээл + тестийн 24 бүлэг болгож, JSON сангийн
780 асуулт бүрийг жолоодох түвшин (хариултын салаа эсвэл нөхцөл байдлыг жолоодох) болгох.

**Архитектур:** Жолоодлогын `Session` нь `Course` (эхлэх байрлал + дүрэм шалгах `judge`) дээр ажилладаг
болно. Ингэснээр хуучин 5 хичээл, хариултын салаа, нөхцөл байдал гурвуулаа нэг машин, кабин, физикийг
ашиглана. Түвшний каталог (`src/lib/levels.ts`) нь асуултын сангаас үүснэ. Тестийн 3D дүр зургийн код
`src/lib/scene/` руу зөөгдөж, хоёр route хуваалцана.

**Tech stack:** Next.js 16, React Three Fiber, three.js, zod, Drizzle. Шинэ: **vitest** (цэвэр логикийн
тест, Task 2).

**Design:** `docs/design/question-drive.md`. Энэ төлөвлөгөөг design-тай хамт уншина.

**Эхлэхээс өмнө:** design-ын PR (#17) багаар зөвшөөрөгдөж merge хийгдсэн байх ёстой.

## Global Constraints

- AGENTS.md бүхэлдээ: файл ≤ 350 мөр, PR < 300 өөрчлөгдсөн мөр, `any` хэрэглэхгүй, зөвхөн
  `console.error`, `page.tsx` нимгэн, `@/` alias, server дээр оролтыг zod-оор шалгана.
- **Нэг Task = нэг branch = нэг PR.** Task бүр өмнөх Task-ынхаа merge-ийн дараа `main`-аас эхэлнэ.
- Хэрэглэгчид харагдах бүх текст монголоор (кирилл). Design-д бичсэн яг тэр текстийг ашиглана:
  `'Замаас гарлаа.'`, `'Хугацаа дууслаа.'`, `'Буруу хариулт. Зөв нь Б.'` гэх мэт.
- Хариултын үсэг: `['А', 'Б', 'В', 'Г', 'Д']`. Сонголт 0 = хамгийн зүүн салаа.
- Ахиц: хуучин 5 хичээл `lesson_number` 1–5, асуулт `бүлэг × 1000 + дугаар` (`14.7` → `14007`).
  `src/db/schema.ts`-д хүрэхгүй.
- Түвшний хаяг: `/simulation/3` (хуучин хичээл), `/simulation/14.7` (асуулт).
- Review: симуляцийн файлууд → anhaa0219, тестийн файлууд → wless976-glitch, `.github/` → platform
  эзэн.
- Task бүрийн төгсгөлд: `npm run lint && npm run typecheck && npm run build`, Task 2-оос хойш мөн
  `npm test`.

## Review Focus

1. **5 сонголттой асуулт (34 ширхэг):** 5 салаа хотын хашлага хооронд багтаж, үсэг нь уншигдах
   ёстой. → Task 4-ийн `laneCenters(5)` тест.
2. **Хэрэглэгч хөдлөхгүй зогсох:** түвшин дуусахгүй гацаж болохгүй, `'Хугацаа дууслаа.'` гарна.
   → Task 4, Task 5-ын judge тест.
3. **Хэрэглэгч ухрах, эсвэл эхлэх цэгээс хойш явах:** нөхцөл байдлын түвшинд `'Замаас гарлаа.'` гарна.
   → Task 5-ын `distanceToPath` тест.
4. **URL-д буруу id** (`14.7.1`, `-1`, `6`, `abc`, `99.1`): 404 гарна. → Task 2-ын `levelById` тест.
5. **"Дахин оролдох":** шинэ оролдлого өмнөх оролдлогын төлөвийг (judge closure) ашиглахгүй.
   → Task 5-ын "хоёр course бие биеэсээ хамааралгүй" тест.

---

### Task 1: Хуваалцах кодыг `src/lib` руу зөөх (зөвхөн зөөнө)

**Files:**

- Move: `src/app/tests/_lib/*` → `src/lib/questions/` (types, topics, bank/, questions/, signCatalog,
  signInfo, legalinfo)
- Move: `src/app/tests/play/_lib/*` → `src/lib/scene/`. Үл хамаарах: `stage.ts`, `startIndex.ts` (зөвхөн
  тест route ашигладаг тул үлдэнэ)
- Modify: 58 файлын import (`@/app/tests/_lib/` → `@/lib/questions/`, `@/app/tests/play/_lib/X` →
  `@/lib/scene/X`)

**Interfaces:** Өөрчлөгдөхгүй. Зөвхөн замууд солигдоно.

- [ ] **Step 1:** `git mv`-ээр зөөнө (git rename болж харагдах ёстой).
- [ ] **Step 2:** Import-уудыг `sed`-ээр солино. Шалгах:
      `grep -rn "@/app/tests/_lib\|@/app/tests/play/_lib/\(actors\|path\|questionScene\|world\)" src`
      үр дүнгүй байх ёстой.
- [ ] **Step 3:** `npm run lint && npm run typecheck && npm run build` → бүгд амжилттай.
- [ ] **Step 4:** `npm run dev` → `/tests/play?topic=9` 3D асуулт урьдынх шигээ ажиллана.
- [ ] **Step 5:** Commit `refactor: move question data and 3D scene builder to src/lib`. PR-ийн review:
      wless976-glitch.

### Task 2: vitest + түвшний каталог

**Files:**

- Create: `vitest.config.mts` (`@` → `src` alias, `environment: 'node'`), `package.json`-д
  `"test": "vitest run"` болон devDependency `vitest`
- Modify: `.github/workflows/ci.yml`. Typecheck-ийн дараа `npm test` алхам нэмнэ.
- Create: `src/lib/questions/player.ts`, `src/lib/questions/player.test.ts`
- Create: `src/lib/levels.ts`, `src/lib/levels.test.ts`

**Interfaces (Produces):**

```ts
// src/lib/questions/player.ts
// camera.driver-ийн оролцогч answer-тай бол тэр; үгүй бол answer-тай эхний kind:'car'; байхгүй бол null
export function pickPlayer(question: Question): ActorDef | null;

// src/lib/levels.ts
export type LevelKind = 'intro' | 'fork' | 'situation';
export type Level = {
  id: string; // '3' эсвэл '14.7'
  number: number; // 3 эсвэл 14007 (lesson_progress.lesson_number)
  chapter: number; // 0 = Ерөнхий ойлголт, 1..24 = TOPICS
  position: number; // бүлэг доторх 1-ээс эхэлсэн дараалал
  kind: LevelKind;
  question?: Question; // intro-д байхгүй
};
export const INTRO_LEVELS = 5;
export const CHAPTERS: { index: number; title: string }[]; // [0 'Ерөнхий ойлголт', ...TOPICS]
export function chapterLevels(chapter: number): Level[];
export function levelById(id: string): Level | null;
export function levelByNumber(levelNumber: number): Level | null;
export function isLevelUnlocked(level: Level, passed: ReadonlySet<number>): boolean;
export function nextLevel(level: Level): Level | null;
```

Асуултын эх сурвалж нь зөвхөн `BANK`. Гараар бичсэн 20 асуулт орохгүй. Асуултын `id` нь `'q14.7'`
хэлбэртэй, `'q'`-гүй хэсэг нь түвшний id болно. `kind` нь `scene` байгаа ба `pickPlayer` утга буцаавал
`'situation'`, бусад тохиолдолд `'fork'`.

- [ ] **Step 1: Бүтэлгүйтэх тестүүдийг бичих**

```ts
// levels.test.ts
expect(levelById('3')).toMatchObject({ kind: 'intro', number: 3, chapter: 0, position: 3 });
for (const bad of ['0', '6', '-1', 'abc', '99.1', '14.7.1', '14.07', ''])
  expect(levelById(bad)).toBeNull();
expect(levelById('14.7')).toMatchObject({ number: 14007, chapter: 14 });
expect(levelById('14.7')?.question?.id).toBe('q14.7');
expect(chapterLevels(0)).toHaveLength(5);
expect(chapterLevels(5)).toHaveLength(120);
expect(chapterLevels(14)).toHaveLength(67);
expect(CHAPTERS.slice(1).reduce((sum, c) => sum + chapterLevels(c.index).length, 0)).toBe(780);
const [first, second] = chapterLevels(14);
expect(isLevelUnlocked(first, new Set())).toBe(true);
expect(isLevelUnlocked(second, new Set())).toBe(false);
expect(isLevelUnlocked(second, new Set([first.number]))).toBe(true);
expect(nextLevel(chapterLevels(0)[4])).toBeNull();
expect(nextLevel(chapterLevels(14).at(-1)!)).toBeNull();
expect(levelByNumber(14007)?.id).toBe('14.7');
// player.test.ts: driver camera + answer → driver; driver answer-гүй → answer-тай эхний car;
// зөвхөн ped answer-тай → null; scene-гүй асуулт → null
```

- [ ] **Step 2:** `npm test` → FAIL (module not found).
- [ ] **Step 3:** `player.ts`, `levels.ts`-ийг хэрэгжүүлнэ.
- [ ] **Step 4:** `npm test` → PASS. Мөн `lint`, `typecheck`, `build`.
- [ ] **Step 5:** Commit `feat: level catalogue built from the test question bank`.

### Task 3: Session-ийг `Course` дээр ажилладаг болгох (үйлдэл өөрчлөгдөхгүй)

**Files (`src/app/simulation/[lesson]/`):**

- Modify: `_lib/session.ts`, `_components/PlayerCar.tsx`, `_components/DrivingSession.tsx`,
  `_components/CityBackdrop.tsx`, `_components/CitySky.tsx`
- Create: `_lib/course.ts`, `_lib/scenarioCourse.ts`, `_hooks/useDrive.ts`

**Interfaces (Produces):**

```ts
// _lib/course.ts
export type Judge = (car: VehicleState, previous: RuleMemo, time: number, dt: number) => RuleMemo;
export type Course = {
  start: { x: number; z: number; heading: number };
  judge: Judge;
  light: (memo: RuleMemo, time: number) => LightPhase;
};
// _lib/scenarioCourse.ts. Хуучин checkRules + lightPhase-ийг Course болгож ороосон
export function scenarioCourse(scenario: Scenario): Course;
// _lib/session.ts. Session.scenario → Session.course
export function createSession(course: Course): Session;
// _hooks/useDrive.ts. DrivingSession-ийн Canvas-аас бусад төлөвийг гаргаж авсан
export function useDrive(
  makeCourse: () => Course,
  onPassed: (timeMs: number) => void,
): {
  sessionRef: RefObject<Session>;
  hud: HudStore;
  input: InputReader;
  status: LessonStatus;
  finished: HudSnapshot;
  isBriefing: boolean;
  view: CameraView;
  start: () => void;
  retry: () => void; // makeCourse()-ийг дахин дуудаж шинэ Session үүсгэнэ
};
// CityBackdrop: props { roadLength: number; seed: number }; CitySky: props { seed: number }
```

- [ ] **Step 1:** Дээрх төрлүүдийг үүсгэж, `PlayerCar`-д гэрлийн өнгийг
      `session.course.light(session.memo, session.time)`-ээр авдаг болгоно.
- [ ] **Step 2:** `DrivingSession`-ийг `useDrive(() => scenarioCourse(scenario), …)` ашигладаг болгоно.
- [ ] **Step 3:** `lint`, `typecheck`, `build`, `npm test` → бүгд амжилттай.
- [ ] **Step 4:** `/simulation/1`…`/5`-ыг жолоодож үзнэ. Тэнцэх, унах (хурд хэтрүүлэх, улаан гэрэл)
      урьдынх шигээ ажиллах ёстой.
- [ ] **Step 5:** Commit `refactor: driving session runs on a course`. Review: anhaa0219.

### Task 4: Хариултын салаа

**Files (`src/app/simulation/[lesson]/`):**

- Create: `_lib/fork.ts`, `_lib/fork.test.ts`, `_lib/levelActions.ts`
- Create: `_components/ForkRoad.tsx`, `_components/ForkSession.tsx`, `_components/QuestionHud.tsx`,
  `_components/QuestionResult.tsx`, `_components/ScenePreview.tsx`
- Modify: `_features/LessonFeature.tsx`. id-д `.` байвал `levelById` → түгжээ шалгана → `ForkSession`.
  Цэггүй id хуучин замаараа явна (Task 6 хүртэл).

**Interfaces:**

- Consumes: `Course`, `useDrive` (Task 3), `Level`, `levelById`, `levelByNumber`, `isLevelUnlocked`,
  `nextLevel` (Task 2), `LEGALINFO_URL`, `buildQuestionScene`, `buildWorld` (`src/lib/…`).
- Produces:

```ts
// _lib/fork.ts
export const FORK = {
  laneWidth: 3.4,
  centerX: CITY_SHIFT_X,
  splitZ: -150,
  barrierZ: -175,
  finishZ: -230,
  barrierHalfWidth: 0.3,
  timeLimit: 90,
};
export const LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];
export function laneCenters(optionCount: number): number[]; // зүүнээс баруун
export function laneAt(x: number, optionCount: number): number | null; // хашлага дээр бол null
export function forkCourse(optionCount: number, answer: number): Course;
// _lib/levelActions.ts ('use server')
export type LevelPassResult = { saved: boolean; nextLevelId: string | null; message: string };
export async function recordLevelPass(input: unknown): Promise<LevelPassResult>;
// zod: { levelNumber: int, timeMs: int 5_000..1_800_000 }; levelByNumber-гүй бол 'Буруу хүсэлт.';
// түгжээтэй бол 'Энэ хичээл түгжээтэй байна.'; savePass-ийг ашиглана
// ForkSession props: { level: Level } (асуултыг server-ээс prop-оор дамжуулна)
```

Judge-ийн дүрэм: замын өргөн = `optionCount × laneWidth`. `|x − centerX|` нь өргөний хагас + 0.6-аас
их бол `'Зорчих хэсгээс гарлаа.'`. `barrierZ`–`finishZ` хооронд `laneAt` нь null бол
`'Хашлага мөргөлөө.'`. `finishZ`-ийг давахад салаа = answer бол `passed` (`'Зөв хариуллаа!'`), өөр бол
`'Буруу хариулт. Зөв нь ${LETTERS[answer]}.'`. `time > timeLimit` бол `'Хугацаа дууслаа.'`. Эхлэх
цэг: `(centerX, 0)`, heading 0.

- [ ] **Step 1: Бүтэлгүйтэх тестүүд (`fork.test.ts`)**

```ts
expect(laneCenters(3).map((x) => x - FORK.centerX)).toEqual([-3.4, 0, 3.4]);
expect(laneCenters(5).every((x) => Math.abs(x - FORK.centerX) <= 8.5 - 1.7)).toBe(true); // хашлага дотор
expect(laneAt(FORK.centerX, 3)).toBe(1);
expect(laneAt(FORK.centerX - 1.7, 3)).toBeNull(); // хоёр салааны зааг дээр
// judge: машин finishZ-ийг 0-р салаагаар давна, answer=0 → passed; answer=1 → reason 'Буруу хариулт. Зөв нь Б.'
// x = centerX + 20 → 'Зорчих хэсгээс гарлаа.'; time 91 → 'Хугацаа дууслаа.'
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** `fork.ts`-ийг хэрэгжүүлнэ.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** UI хэсэг:
  - `ForkRoad`: асфальт, `splitZ` хүртэл тасархай зураас, `barrierZ`-аас хашлага, `splitZ` дээр үсэгтэй
    самбар (`useCanvasTexture`). Ард нь `CityBackdrop roadLength={-FORK.finishZ}`.
  - `QuestionHud`: жолоодох үед асуулт, үсэгтэй хариултуудыг харуулна.
  - `ScenePreview`: briefing дээр асуулт `scene`-тэй бол 3D дүр зургийг жижиг Canvas-д тоглуулна.
  - `QuestionResult`: шийдэл, шалтгаан, бүх сонголт (зөв нь ногоон), тайлбар, зөвлөмж, `ЗХД {rule}` →
    `LEGALINFO_URL`, мөн [Дахин оролдох], [Дараагийн], [Бүх хичээл] товчнууд.
- [ ] **Step 6:** `lint`, `typecheck`, `build`. `/simulation/5.4` (3 сонголт) болон 5 сонголттой нэг
      асуултыг жолоодож үзнэ: зөв салаа → тэнцэнэ, буруу → зөв үсэг гарна, хадгалагдана.
- [ ] **Step 7:** Commit `feat: answer-fork levels for test questions`. Review: anhaa0219.

### Task 5: Нөхцөл байдлыг жолоодох

**Files:**

- Modify: `src/lib/scene/questionScene.ts`. `buildSceneStatics(question): THREE.Group`-ийг гаргаж авна
  (тэмдэглэгээ, тэмдэг, гэрэл, цагдаа, саад; сум орохгүй). `src/lib/scene/actors.ts`: `updateActor`-ийн
  байрлуулах хэсгийг `placeActor(actor, pose, seconds)` болгож гаргана. Тестийн зураг өөрчлөгдөхгүй.
- Create: `src/app/simulation/[lesson]/_lib/drill.ts`, `_lib/drill.test.ts`,
  `_components/SituationScene.tsx`, `_components/SituationSession.tsx`
- Modify: `_features/LessonFeature.tsx`. `kind === 'situation'` бол `SituationSession`.

**Interfaces (Produces):**

```ts
// _lib/drill.ts
export type ActorPose = { id: string; x: number; z: number; angle: number };
export function correctPath(player: ActorDef): BuiltPath; // buildPath([...path, ...answer.path])
export function distanceToPath(
  path: BuiltPath,
  x: number,
  z: number,
): { distance: number; along: number };
export function actorPoseAt(def: ActorDef, clock: number): ActorPose; // situation → answer (delay-тай)
export function shouldYield(def: ActorDef, pose: ActorPose, car: VehicleState): boolean;
export type Drill = { course: Course; poses: () => ActorPose[] };
export function createDrill(question: SceneQuestion, player: ActorDef): Drill;
```

Дүрэм (design-аас): бусад оролцогч бүр өөрийн цагтай. `shouldYield` үнэн бол цаг нь зогсоно:
`answer.delay > 0` бөгөөд оролцогчийн урд 6 м-ийн цэгээс 3 м дотор машин байвал. Judge:
`distance > 1.5` нь 0.5 с-ээс удаан бол `'Замаас гарлаа.'`. Мөргөлдөх радиус: ped 0.9, moto 1.4,
truck/bus/artbus/tanker 3.0, бусад 2.2. Мөргөлдвөл `'${нэр}-ийг мөргөлөө.'` (Явган хүн, Мотоцикл,
Автомашин, Ачааны машин, Автобус). `along ≥ length − 2` бол `passed` (`'Зөв жолоодлоо!'`).
`time > length / 2 + 20` бол `'Хугацаа дууслаа.'`. Эхлэх цэг: `poseAt(path, 0)`.

- [ ] **Step 1: Бүтэлгүйтэх тестүүд (`drill.test.ts`, motoPriority-тэй ижил хэлбэрийн fixture)**

```ts
expect(distanceToPath(path, onPath.x, onPath.z).distance).toBeCloseTo(0);
expect(distanceToPath(path, onPath.x + 2, onPath.z).distance).toBeCloseTo(2);
expect(distanceToPath(path, start.x, start.z + 5).distance).toBeGreaterThan(1.5); // ухарсан
// actorPoseAt: situation-ийн дунд → path дээр; situation + delay-ээс өмнө → answer-ийн эхэнд хүлээнэ
// shouldYield: delay>0, машин урд 4 м → true; delay байхгүй → false; машин ард → false
// judge: path дагуу явсан машин → passed; 2 м хажуугаар 0.6 с → 'Замаас гарлаа.';
//        мотоциклын байрлал дээр → 'Мотоциклыг мөргөлөө.'; хөдлөхгүй → 'Хугацаа дууслаа.'
// createDrill(q, p) хоёр удаа: нэгийг нь урагшлуулахад нөгөөгийн poses() өөрчлөгдөхгүй
```

- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** `drill.ts`-ийг хэрэгжүүлж, scene-ийн хоёр функцийг гаргаж авна.
- [ ] **Step 4:** `npm test` → PASS. `/tests/play`-ийн 3D асуултууд урьдынх шигээ.
- [ ] **Step 5:** `SituationScene` (`buildWorld` + `buildSceneStatics` + тоглогчоос бусад оролцогчид,
      `useFrame`-д `drill.poses()` → `placeActor`), `SituationSession` (`useDrive(() => drill.course)`,
      briefing дээр асуулт + "Та {өнгө} машиныг жолоодно", үр дүнд `QuestionResult`).
- [ ] **Step 6:** `lint`, `typecheck`, `build`. Situation төрлийн 5 түвшинг жолоодож үзнэ. Тоглох
      боломжгүй нь гарвал `player.ts`-ийн дүрмийг чангатгаж fork руу шилжүүлнэ (тест нэмнэ).
- [ ] **Step 7:** Commit `feat: drive the situation of 3D test questions`. Review: anhaa0219,
      wless976-glitch (scene).

### Task 6: Шинэ газрын зураг, хуучин 795 хичээлийг хасах

**Files:**

- Modify: `src/app/simulation/_components/LevelMap.tsx`. `CHAPTERS` + `chapterLevels`, `done/total`.
  Prop: `initialChapter?: number`.
- Modify: `LevelTile.tsx`. Prop нь `level: Level`, холбоос `/simulation/${level.id}`.
- Modify: `_features/LevelMapFeature.tsx`. `?chapter=` параметрийг zod-оор уншиж `initialChapter`
  болгоно.
- Modify: `[lesson]/_features/LessonFeature.tsx`. Бүх id `levelById`-ээр явна. Түгжээтэй бол
  `/simulation?chapter=${level.chapter}` руу шилжүүлнэ.
- Modify: `[lesson]/_lib/scenarios.ts`. `lessonScenario(n)` зөвхөн 1–5, загвар `ALL[n−1]`,
  `BY_CATEGORY` хасагдана. `Briefing.tsx`: `'Ерөнхий ойлголт · {n}/5'`.
- Modify: `DrivingSession.tsx`. Хадгалахдаа `recordLevelPass` ашиглана. Delete: `[lesson]/_lib/actions.ts`,
  `src/lib/lessons.ts`.

- [ ] **Step 1:** `levels.test.ts`-д нэмнэ: `levelById('6')` нь null (хуучин хичээл хасагдсан),
      `chapterLevels(0)[0].kind === 'intro'`.
- [ ] **Step 2:** Дээрх өөрчлөлтүүд. `grep -rn "lib/lessons\|recordPass\b" src` үр дүнгүй.
- [ ] **Step 3:** `npm test`, `lint`, `typecheck`, `build`.
- [ ] **Step 4:** `/simulation` дээр 25 бүлэг харагдана, нэр нь `/tests`-тэй ижил. 14-р бүлэгт 67 түвшин.
      Түгжээтэй түвшний URL → газрын зургийн 14-р бүлэг рүү буцаана.
- [ ] **Step 5:** Commit `feat: simulation map follows the 24 test chapters`. Review: anhaa0219.

### Task 7: Тест талд "Жолоодож үз" товч

**Files:** Modify `src/app/tests/play/_components/AnswerFeedback.tsx` (+ шаардлагатай бол props
дамжуулах `QuestionPanel.tsx`).

- [ ] **Step 1:** Асуултын id `q`-ээр эхэлдэг бол (JSON сан) хариултын дараа
      `<Link href="/simulation/{id.slice(1)}">Жолоодож үз →</Link>` харуулна. Гараар бичсэн асуултад
      харуулахгүй.
- [ ] **Step 2:** `lint`, `typecheck`, `build`. `/tests/play?topic=14` → хариулах → товч дарахад
      `/simulation/14.x` нээгдэнэ, түгжээтэй бол 14-р бүлгийн газрын зураг руу орно.
- [ ] **Step 3:** Commit `feat: drive-it link after each test answer`. Review: wless976-glitch.
