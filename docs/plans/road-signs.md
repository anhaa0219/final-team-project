# Замын тэмдэг ба тэмдэглэгээ — ажлын төлөвлөгөө

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Бүх симуляцийн түвшинд МУ-ын тэмдэг, тэмдэглэгээг замын бүтцээс автоматаар байрлуулах.

**Architecture:** Цэвэр функцууд (`_lib/map/*`) түвшний хавтангаас (`control`, `mainAxis`, `limitKmh`,
`rail`, zebra) "виртуал" хавтангийн тэмдэг үүсгэж, гар тэмдэгтэй нийлүүлнэ; одоогийн байрлалын
(`props.ts`), шүдний (`markings.ts`) код нийлсэн жагсаалтыг уншина. Шинэ zebra-г `map.crosswalks`-ын
төгсгөлд нэмнэ. Самбар нь тусдаа цэвэр функц + R3F компонент.

**Tech Stack:** Next.js 16, React Three Fiber, three.js, TypeScript, vitest.

**Spec:** `docs/design/road-signs.md`

## Global Constraints

- Бүх файл `src/app/simulation/[lesson]/` дотор; `judge/`-д хүрэхгүй; `traffic/world.ts`-д зөвхөн
  `buildMap(...)` → `buildLevelMap(level)` нэг мөр (зан төлөв өөрчлөгдөхгүй — сүнс-тест баталгаа).
- Файл бүр ≤ 350 мөр, `any` хэрэглэхгүй, `console.log` үгүй, `@/` alias.
- Гар тэмдэг үргэлж үлдэнэ, эхэнд байрлана; автомат тэмдэг ижил (хавтан, чиглэл) дээр түүний ард 1.2 м.
- Хотын өгөгдмөл хурд 60 км/ц. Каталогт байгаа хурдны тэмдэг: `speed20|40|50|60|70`, `endSpeed40|50`.
- Түвшний `walkers[].crosswalk` дугаар хөдлөхгүй: шинэ zebra зөвхөн жагсаалтын төгсгөлд.
- Нэг commit, нэг PR → `main` (300 мөрөөс хэтэрнэ — PR тайлбарт бичнэ).
- `main` дээрх 3 хуучин унасан тест (`levels.test.ts`, `mapData.test.ts` — бүлгийн түвшний тоо) энэ
  ажлын хамрах хүрээнд биш; бусад 441 тест ногоон хэвээр байх ёстой.

## Review Focus

1. Гар `stop`/`giveWay` тавьсан уулзварт автомат `mainRoad`/`giveWay` давхардах → Task 1 dedupe тест.
2. Хурдны бүсийн дундах уулзвар тэмдэг давхардуулах → Task 1 "cross tile is no change" тест.
3. Шинэ zebra тоглогчийн зогсох зорилго / зогссон машин дээр гарах → Task 2 бүх түвшний тест.
4. Тэмдэг, самбар барилга/мод/шон дээр эсвэл бие биен дээр зогсох → Task 1, 4 бүх түвшний тест.
5. Төмөр замын гарамд гол/тэнцүү замын тэмдэг гарах → Task 1 гарамын тест.

---

### Task 1: Автомат тэмдэг + шүд

**Files:**

- Create: `_lib/map/autoSigns.ts`, `_lib/map/autoSigns.test.ts`
- Modify: `_lib/map/buildMap.ts` (`RoadMap.hasLight`, `buildMap(tiles, limit, options?)`),
  `_lib/map/props.ts` (`tileSigns` нийлсэн жагсаалтаас), `_lib/map/markings.ts` (`yieldTeeth`),
  `_lib/map/scenery.test.ts`

**Interfaces:**

- Produces:
  - `type BuildOptions = { hasLight?: boolean; extraCrosswalks?: Cell[] }` (default `hasLight: true`;
    `extraCrosswalks` Task 2-т).
  - `RoadMap.hasLight: boolean`.
  - `autoSigns.ts`: `export function mergedSigns(map: RoadMap): Map<string, TileSign[]>` — `cellKey`
    → гар тэмдэг эхэнд, дараа нь автомат. `export function isRailCrossing(map: RoadMap, tile: CrossTile): boolean`.
  - `export const SPEED_SIGN: Partial<Record<number, SignType>>`, `END_SPEED_SIGN` (ижил хэлбэр).

- [ ] **Step 1: Failing tests** (`autoSigns.test.ts`; `signsAt(map, [c, r], dir)` = тухайн хавтангийн тэмдгийн төрөл):
  - `main` `plus(2, {control:'main', mainAxis:'ns'})` → `[0,2]`: n,s → `['mainRoad']`; e,w → `['giveWay']`.
  - `none` → `[0,1]` n, `[0,3]` s, `[-1,2]` e, `[1,2]` w → `['equalCross']`; уулзвар дээр юу ч үгүй.
  - `light` → дээрх 4 хавтанд `['lightsAhead']`.
  - `officer` (`CHAPTER_7[0].tiles`): `hasLight:true` → `lightsAhead`; `false` → эрхийн тэмдэг огт үгүй.
  - `main` `mainAxis`-гүй → `equalCross`.
  - Гарам `CHAPTER_16[1].tiles` (`main`, гар `railNoBarrier` n `[0,1]`): `[0,3]` s → `['railNoBarrier']`,
    `[0,2]` s → `['railCross']`, n-д автомат үгүй; `mainRoad`/`giveWay`/`equalCross` хаана ч үгүй.
    `CHAPTER_16[0]` (`light`) → `[0,3]` s → `['railBarrier']`, `railCross` үгүй.
  - Dedupe: `CHAPTER_14[1]` — (хавтан, чиглэл) бүрт эрхийн бүлгийн тэмдэг ≤ 1.
  - Хурд (level 60): `withRows(column([0..6],{limitKmh:60}),[2,3,4],{limitKmh:40})` → n: `[0,2]` `speed40`,
    `[0,5]` `endSpeed40`; s: `[0,4]` `speed40`, `[0,1]` `endSpeed40`; `[0,0]` n-д хурдны тэмдэг үгүй.
    `column([0..3],{limitKmh:20})` → `[0,0]` n `speed20`, `[0,3]` s `speed20`. 30 км/ц → тэмдэг үгүй.
    Гар `speed40` n-тэй (`CHAPTER_11[1].tiles`) → n-д автомат хурдны тэмдэг үгүй, s-д бий.
    Хурдны бүсийн дундах уулзвар (бүс 40, `plus` 2-р мөрөнд, level 40) → уулзварын дараа тэмдэг давтахгүй.
  - Явган: `withRows(column([0..4]),[2],{crosswalk:true})` → `[0,1]` n, `[0,3]` s → `['pedWarn']`;
    `CHAPTER_1[2].tiles` (гар `pedWarn` n) → n-д давхардахгүй, s-д бий.
  - `scenery.test.ts` → `yieldTeeth(buildMap(plus(2,{control:'main',mainAxis:'ns'}),60))` чиглэлүүд `{e,w}`.
  - Бүх `SIM_LEVELS` (`buildMap(level.tiles, level.limitKmh, {hasLight: level.light !== undefined})`):
    `signSpots` бүр асфальт дээр биш; `crosswalk`-аас бусад тэмдэг zebra-гийн тэгш өнцөгтөөс ≥ 3 м;
    гэрлийн шонгоос > 1.5 м; хоёр тэмдгийн зай ≥ 1.19 м.
- [ ] **Step 2:** `npx vitest run src/app/simulation` → шинэ тест FAIL.
- [ ] **Step 3: Implement** `mergedSigns` (spec-ийн хүснэгт, бүлгүүд, байрлал: уулзварын тэмдэг → уулзварын
      хавтан; урьдчилсан → `neighbour(at, opposite(dir))` энгийн (rail биш) зам; хурд → өөрчлөгдсөн хавтан,
      уулзварыг алгасаж өмнөх энгийн хавтантай харьцуулна; `pedWarn` → `crossId === null` zebra бүрийн өмнөх
      энгийн хавтан, үгүй бол zebra-гийн хавтан). `tileSigns`, `yieldTeeth` → `mergedSigns(map)`.
      Байрлалын зөрчил гарвал `props.ts`-д эхний ээлжинд ухраах (2 м хойш) дүрмийг өргөтгөнө.
- [ ] **Step 4:** `npx vitest run` → шинэ тест PASS, сүнс-тест 360 бүгд PASS.

### Task 2: Шинэ zebra + `buildLevelMap`

**Files:**

- Create: `_lib/map/autoCrosswalks.ts`, `_lib/map/levelMap.ts`, `_lib/map/autoCrosswalks.test.ts`
- Modify: `_lib/map/buildMap.ts` (`extraCrosswalks` төгсгөлд), `_lib/map/markings.ts` (зураас алгасах
  нь `map.crosswalks`-аас), `_lib/traffic/world.ts:35`, `_components/LevelSession.tsx:36`

**Interfaces:**

- Consumes: `BuildOptions` (Task 1), `routePath`, `pointAlong` (`route.ts`).
- Produces: `autoCrosswalkCells(level: SimLevel, map: RoadMap): Cell[]`; `buildLevelMap(level: SimLevel): RoadMap`
  (= `buildMap(tiles, limit, {hasLight, extraCrosswalks: autoCrosswalkCells(level, base)})`).

- [ ] **Step 1: Failing tests:**
  - `column([0..6])` level → нүднүүд нь `[0,1..5]` дотор, тоглогчийн эхлэл биш, хоорондоо ≥ 120 м, ≥ 1.
  - Бүх `SIM_LEVELS`: `buildLevelMap(l).crosswalks.slice(0, n)` = `buildMap(l.tiles, l.limitKmh).crosswalks`.
  - Бүх `SIM_LEVELS`: шинэ zebra `rail` хавтан, уулзвартай залгаа хавтан дээр биш; хуучин zebra-аас ≥ 80 м;
    `goal.atM`, `stopAtM`, `laneChange.afterM` цэгээс ≥ 25 м.
  - `markingRects`: шинэ zebra-гийн хавтанд zebra дээгүүр тасархай шугам үгүй.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (нэр дэвшигчийг `(col,row)`-оор эрэмбэлж шунахай сонгоно).
- [ ] **Step 4:** `npx vitest run` → PASS (сүнс-тест бүгд).

### Task 3: Ойртох шугам + захын шугам

**Files:** Modify `_lib/map/markings.ts`; Create `_lib/map/edgeLines.ts` (`edgeLineRects(map): MarkRect[]`);
Test `_lib/map/scenery.test.ts`.

- [ ] **Step 1: Failing tests:**
  - `plus(2,{control:'none'})`: `[0,1]`-ийн хойд хагаст (z ∈ [-60,-40]) `sz === 6` зураас бий, өмнөд хагаст
    `sz === 3` л. 2 эгнээтэй (`lanes:2`) бол зөвхөн уулзвар руу явах урсгалын (`x = +3.5`) шугам урт.
  - `column([0])`: `x ≈ ±3.25` дээр `sz === 40` хоёр шугам; уулзварын салаан дээр хайрцгаас гадна л.
  - Одоогийн "paints only on the asphalt", "keeps the junction box free" ногоон.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (урт зураас 6 м / зай 2 м; захын шугам 0.15 м, асфальтын
      захаас 0.25 м дотор, zebra дээр тасарна). **Step 4:** PASS.

### Task 4: Урьдчилсан заах самбар

**Files:**

- Create: `_lib/map/directionBoards.ts`, `_lib/map/directionBoards.test.ts`, `_lib/boardArt.ts`,
  `_components/DirectionBoards.tsx`
- Modify: `_components/LevelScene.tsx` (`<DirectionBoards map={map} />`), `_lib/map/cityLots.ts` (`posts()`-д самбар)

**Interfaces:**

- Produces: `type BoardExit = { turn: Turn; name: string }`;
  `type DirectionBoard = { x: number; z: number; face: Face; exits: BoardExit[] }`;
  `directionBoards(map: RoadMap): DirectionBoard[]`; `drawBoard(ctx, exits)` (канвас 512×320).
- Values: нэрс — Сүхбаатарын талбай, Зайсан, Нисэх, Яармаг, Баянгол, Чингэлтэй, Төв шуудан, Нарантуул,
  Офицеруудын ордон, Их тойруу, Гандан, Бөхийн өргөө; гарцын нэр `NAMES[(base + i*3) % 12]`,
  `base` = уулзварын нүднээс, `i` = гарцын чиглэлийн дугаар (n,e,s,w). Байрлал: өмнөх хавтангийн
  `-TILE/2 + 11`, баруун тийш `lanes*LANE_WIDTH + 2.3`; самбар 2.0×1.25 м, доод ирмэг 2.3 м, хоёр шон ±0.8 м.

- [ ] **Step 1: Failing tests:** `light` `plus(2)` → 4 самбар, тус бүр 3 гарц (зүүн→шулуун→баруун дараалал);
      `tee(2, {control:'light'}, 'n')` → тоглогчийнх 2 гарц; `none` → 0; гарам → 0; нэг (уулзвар, гарц)-ын нэр
      бүх самбарт ижил, нэг самбарт давхардахгүй; бүх `SIM_LEVELS`-д самбар асфальт дээр биш, мод/гэрэлтүүлэг/барилгаас
      ≥ 2.5 м (`cityLots` `posts`-д нэмсний дараа).
- [ ] **Step 2:** FAIL. **Step 3:** Implement; компонент `MapSigns` шиг `useMemo` + `<primitive>`, текстурыг unmount-д dispose.
- [ ] **Step 4:** PASS.

### Task 5: Шалгах ба PR

- [ ] `npm run lint && npm run typecheck && npm run build` → алдаагүй.
- [ ] `npx vitest run` → зөвхөн дээрх 3 хуучин тест унана.
- [ ] Хөтөч: `/simulation/1.1`, `1.2`, `4.x`, `14.2`, `16.2` дэлгэцийн зураг (scratchpad-д, репод биш).
- [ ] Нэг commit `feat: road signs and markings from the road layout`, push, `gh pr create --base main`
      (хэрэглэгчийн зөвшөөрлөөр).
