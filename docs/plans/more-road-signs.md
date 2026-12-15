# Замын нөхцөлөөс гарах нэмэлт тэмдэг — ажлын төлөвлөгөө

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Хонгил, гүүр, автобусны буудал, олон эгнээтэй уулзвар, суурин газрын гаднах зам, тууш замд
тохирох тэмдгийг зөв газарт нь гаргах.

**Architecture:** Тэмдэг (`TileSign`) нь `autoSigns.mergedSigns`-аар, самбар (тэмдгийн каталогт
багтахгүй өргөн хавтан) нь `directionBoards`-той ижил цэвэр функц + `DirectionBoards.tsx`-аар гарна.
Автобусны буудал түвшний `traffic`-ийг уншдаг тул `buildLevelMap` тооцоолж `buildMap`-д `extraSigns`
болгон өгнө. Хичээлээс шалтгаалах 5.4, 5.1-ийг түвшний өгөгдөлд гараар тавина.

**Tech Stack:** Next.js 16, React Three Fiber, three.js, TypeScript, vitest.

**Spec:** `docs/design/more-road-signs.md`

## Global Constraints

- Бүх код `src/app/simulation/[lesson]/` дотор, Task 3 л `src/lib/simLevels/`-д; `judge/`, `traffic/`-д хүрэхгүй.
- Каталог (`src/lib/questions/signCatalog.ts`, `signInfo.ts`) ба тэмдгийн зураг өөрчлөхгүй.
- Гар тэмдэг үргэлж үлдэж, ижил төрлийн автомат тэмдгийг унтраана.
- Файл бүр ≤ 350 мөр, `any` үгүй, `console.log` үгүй, `@/` alias.
- Нэг commit, нэг PR → `main` (300 мөрөөс хэтэрвэл PR тайлбарт бичнэ).
- Одоогийн 1521 тест ногоон хэвээр (өөрчлөх тест л өөрчлөгдөнө).

## Review Focus

1. Самбар/тэмдэг аль нэг түвшинд zebra, гэрлийн шон, мод, барилга дээр зогсох → Task 1 (одоогийн
   «every level» тест шинэ тэмдгийг хамарна), Task 2 (самбарын «every level» тест бүх төрлийг хамарна).
2. Уулзварын өмнө дараалалд зогссон автобусанд буудлын тэмдэг гарах → Task 1 тест.
3. Эгнээний самбарын сум замд будсан сумаас зөрөх → Task 2 бүх түвшний тест.
4. Хоёр хавтан дамнасан гүүрэнд нэг чиглэлд хоёр хавтан, эсвэл өөр нэр гарах → Task 2 тест (12.11).
5. Хонгил уулзвар эсвэл газрын зургийн захтай залгаа үед тэмдэг уулзвар дээр/газрын зургаас гадна гарах → Task 1 тест.

---

### Task 1: «Хонгил» анхааруулга ба автобусны буудал

**Files:**

- Create: `_lib/map/busStops.ts`, `_lib/map/busStops.test.ts`
- Modify: `_lib/map/buildMap.ts` (`PlacedSign`, `BuildOptions.extraSigns`, `RoadMap.extraSigns`),
  `_lib/map/autoSigns.ts` (`tunnelSigns`, `extraSigns` нийлүүлэх; локал `Placed` → `PlacedSign`),
  `_lib/map/levelMap.ts`, `_lib/map/autoSigns.test.ts`

**Interfaces:**

- Produces: `export type PlacedSign = { cell: Cell; sign: TileSign }` (`buildMap.ts`);
  `BuildOptions = { hasLight?; extraCrosswalks?; extraSigns?: PlacedSign[] }`; `RoadMap.extraSigns: PlacedSign[]`;
  `busStopSigns(level: SimLevel, map: RoadMap): PlacedSign[]` (`busStops.ts`).

- [ ] **Step 1: Failing tests** — `autoSigns.test.ts` `describe('tunnel warnings')`:
  - `tunnel = column([0..5]).map(row 3 → feature 'tunnel')`: `typesAt([0,2],'n')` ⊇ `'tunnel'`,
    `typesAt([0,4],'s')` ⊇ `'tunnel'`; `[0,3]`-д `tunnel` үгүй.
  - Хонгил `[0,1]`, уулзвар `[0,0]`-тай залгаа (`plus`-ийн мөрийг өөрчил): уулзвар дээр `tunnel` үгүй.
  - `CHAPTER_9` 9.12, `CHAPTER_13` 13.10: n, s хоёуланд нэг нэг `tunnel`.
  - Хонгил `[0,0]` (газрын зургийн эхэнд) → n чиглэлд `tunnel` үгүй, алдаа үгүй.
    `busStops.test.ts`:
  - 21.3 (`CHAPTER_21`) → `[{ cell: [0, 3], sign: { type: 'busStop', dir: 'n' } }]`; 23.x (bus `stopAtM: 88`) → ижил.
  - 2.x (bus `at [0,2]`, `stopAtM: 20`) → `cell [0, 2]`; 2.x (bus `lane: 1`) → `[]`.
  - Уулзварын өмнө: `plus(2)`-д bus `at [0,0] stopAtM 30` (урд нь `[0,2]` уулзвар) → `[]`.
  - Зорилго ойр: дээрх 21.3-д `goal: { atM: автобусны цэгээс ≤ 20 м }` → `[]`.
  - `buildLevelMap(21.3)` → `mergedSigns`-д `[0,3]` n `busStop`.
- [ ] **Step 2:** `npx vitest run src/app/simulation` → шинэ тестүүд FAIL.
- [ ] **Step 3: Implement.** `tunnelSigns(map)`: `feature === 'tunnel'` хавтангийн тэнхлэгийн 2 чиглэлд,
      өмнөх хавтан `road`, `!rail`, `feature !== 'tunnel'` бол тэнд `tunnel`; `[at, before]`-д гар `tunnel`
      байвал алгасна. `mergedSigns`: гар → `map.extraSigns` → бусад автомат. `busStopSigns`: `kind 'bus'`,
      `stopAtM` бий, `(route.lane ?? 0) === 0`; урд цэг `pointAlong(routePath(map, route), stopAtM)`-ийн
      хавтан `road`, `!rail`, `!feature`, урд хөрш нь `cross` биш; `level.goal` байвал тоглогчийн зам дээрх
      `goal.atM` цэгээс ≥ 20 м; чиглэл = `heading`-д хамгийн ойр `DIR_HEADING`; гар `busStop` (ижил чиглэл) байвал алгасна.
      `buildLevelMap` — `extraSigns: busStopSigns(level, base)`.
- [ ] **Step 4:** `npx vitest run` → бүгд PASS (одоогийн «every level» тэмдгийн тест орно).

### Task 2: Эгнээний самбар (5.10.а) ба голын нэр (5.35)

**Files:**

- Create: `_lib/map/roadBoards.ts`, `_lib/map/roadBoards.test.ts`
- Modify: `_lib/map/arrows.ts` (`laneTurns` гаргах), `_lib/boardArt.ts` (`drawLaneBoard`, `drawNamePlate`),
  `_components/DirectionBoards.tsx` (бүх самбар), `_lib/map/cityLots.ts` (`posts()`), `_lib/map/directionBoards.test.ts`

**Interfaces:**

- Produces: `laneTurns(map: RoadMap, cross: CrossTile, dir: Dir): Turn[][]` (index 0 = баруун эгнээ; `laneArrows` үүнийг ашиглана);
  `type LaneBoard = { x; z; face: Face; lanes: Turn[][] }` (зүүнээс баруун);
  `type NamePlate = { x; z; face: Face; name: string }`;
  `laneBoards(map): LaneBoard[]`, `namePlates(map): NamePlate[]`, `RIVERS = ['Туул гол', 'Сэлбэ гол', 'Дунд гол', 'Улиастай гол']`.
- Values: эгнээний самбар — уулзварын өмнөх энгийн хавтанд `-TILE/2 + 27` м, баруун тийш
  `lanes*LANE_WIDTH + 2.3`; хэмжээ `0.55*lanes + 0.3` × 1.1 м, доод ирмэг 2.3 м. Голын нэр — гүүрний
  эхний хавтанд `-TILE/2 + 9` м, баруун тийш `lanes*LANE_WIDTH + 1.3`; 1.6 × 0.5 м, доод ирмэг 2.0 м.
  Нэр — газрын зургийн гүүрний хамгийн бага нүднээс (`col*7 + row*5`) `% 4`; нэг газрын зурагт нэг гол.

- [ ] **Step 1: Failing tests** (`roadBoards.test.ts`):
  - `plus(2, {control:'light'}, {lanes:2})` → 4 самбар, тус бүр `[['left','straight'], ['straight','right']]`.
  - `tee(2, {control:'light'}, 'n', {lanes:2})` тоглогчийн самбар → `[['left'], ['right']]`.
  - Нэг эгнээтэй `plus(2)` → `[]`; `CHAPTER_16[0]` (гарам) → `[]`.
  - Бүх `SIM_LEVELS`: самбар бүрийн `lanes` = тухайн уулзварын `laneArrows` (`turns`)-тай ижил (зүүнээс баруун).
  - 9.12 (гүүр `[0,1]`) → 2 хавтан (n `[0,1]` эхэнд, s `[0,1]` эхэнд), нэр `RIVERS`-д.
  - 12.11 (гүүр `[0,2]`, `[0,3]`) → 2 хавтан (n, s тус бүр 1), нэр ижил.
  - Гүүргүй түвшин → `[]`.
    `directionBoards.test.ts` «every level» тест → `directionBoards`, `laneBoards`, `namePlates` бүгд:
    асфальт дээр биш, мод/гэрэлтүүлэг/барилгаас ≥ 2.5 м; нэмээд zebra-аас ≥ 3 м, `signSpots`, `lightPosts`-оос ≥ 1.5 м.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3: Implement.** `laneBoards` — `lanesOf(cross) ≥ 2`, гарам биш, өмнөх хавтан энгийн зам;
      `lanes = laneTurns(...).reverse()`. `namePlates` — гүүрийн хавтан, өмнөх хавтан (`opposite(dir)`) гүүр биш.
      `drawLaneBoard(ctx, lanes)` — цэнхэр, цагаан хүрээ, эгнээ бүрт `arrowArt` сум, эгнээний хооронд
      цагаан тасархай; `drawNamePlate(ctx, name)` — цэнхэр, цагаан хүрээ, цагаан bold бичвэр.
      `DirectionBoards.tsx` — `makeBoard(spot, texture, {width, height, bottom})` гурван төрөлд.
      `cityLots.posts()`-д `laneBoards`, `namePlates`.
- [ ] **Step 4:** `npx vitest run` → PASS.

### Task 3: «Суурин газрын төгсгөл», «Тууш зам» хичээлд

**Files:** Modify `src/lib/simLevels/chapter05/directions.ts` (5.15, 5.18), `src/lib/simLevels/chapter11.ts`
(11.6, 11.7), `src/lib/simLevels/chapter19.ts` (19.1–19.6); Test `src/lib/simLevels/lessonSigns.test.ts`.

- [ ] **Step 1: Failing test:** 5.15, 5.18, 11.6 → `[0,0]` хавтанд `{ type: 'endTown', dir: 'n' }`;
      11.7, 19.1–19.6 → `[0,0]`-д `{ type: 'motorway', dir: 'n' }` (жагсаалтын эхэнд; 19.1-ийн `speed70` хэвээр).
- [ ] **Step 2:** FAIL. **Step 3:** `signAt(..., [0, 0], [...])`-ээр нэмнэ. **Step 4:** `npx vitest run` → PASS (сүнс-тест бүгд).

### Task 4: Шалгах ба PR

- [ ] `npm run lint && npm run typecheck && npm run build` → алдаагүй; `npx vitest run` → бүгд PASS.
- [ ] Хөтөч дээр 9.12 (хонгил, гүүр), 21.3 (буудал), олон эгнээтэй гэрлэн уулзвар, 11.6, 19.1-ийн дэлгэцийн зураг.
- [ ] Нэг commit (`feat: more road signs from the road layout`), хэрэглэгч зөвшөөрвөл push + PR → `main`.
