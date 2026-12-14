# Тестийн асуултын түвшнүүд — хэрэгжүүлэх төлөвлөгөө

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Зорилго:** Жолоодож болох 489 тестийн асуулт бүрийг симуляцийн түвшинд хамруулж, тестээс
"🚗 Жолоодож үз" холбоосоор тэр түвшинг нээх.

**Бүтэц:** `SimLevel`-д `questions` талбар нэмж, `questionCoverage.ts`-ийн тест хамрагдалтыг хянана.
Хуучин 120 түвшинг асуулттай холбоод, шинэ түвшнийг одоогийн өгөгдлийн хэлбэрээр бүлэг бүрт нэмнэ.
Хөдөлгүүрт дутуу хэсгийг (гүйцэх, буцаж эргэх г.м.) нэг нэгээр нь нэмж, дараа нь түүний түвшнүүдийг
бичнэ.

**Технологи:** Next.js 16 App Router, TypeScript, zod, vitest, React Three Fiber (одоогийнх).

**Дизайн:** `docs/design/question-levels.md`. Түвшний хэлбэр, сүнсний тест:
`docs/plans/simulation-chapters.md`. Хөдөлгүүрийн хэсгүүдийн дэлгэрэнгүй:
`docs/plans/simulation-phase-2.md`.

## Нийтлэг шаардлага

- AGENTS.md-ийн бүх дүрэм: файл ≤ 350 мөр, PR < 300 мөр, `any` байхгүй, нэг файлд нэг компонент,
  `@/` импорт, `page.tsx` нимгэн, шинэ npm сан нэмэхгүй.
- Нэг ажил = нэг branch = **нэг commit** = main руу нэг PR. Өмнөх ажил merge болсны дараа эхэлнэ.
- Хэрэглэгчид харагдах бүх текст монгол кириллээр.
- Түвшин бүр `ghost.test.ts`-ийг давна: болгоомжтой сүнс `'Зөв жолоодлоо!'` гэж давна, `flaw`-тай
  сүнс яг `flawReason`-оор унана.
- ЗХД-ийн заалтыг legalinfo.mn-ээс шалгаж бичнэ, батлагдаагүй бол `clause: null`.
- Түвшний `position` бүлэг дотроо 1-ээс тасралтгүй, ≤ 999. Шинэ түвшин бүлгийн хамгийн сүүлийн
  түвшний араас орно.
- Шинэ дүрмийн шалтгааны текст: `simulation-phase-2.md`-ийн хүснэгтээс яг хуулна. Тэнд байхгүй
  дүрмийнх:

  | Дүрэм (`RuleId`) | Шалтгаан                                   |
  | ---------------- | ------------------------------------------ |
  | `shoulder`       | `Хөвөөгөөр явлаа.`                         |
  | `bikeLane`       | `Дугуйн эгнээгээр явлаа.`                  |
  | `middleLane`     | `Дунд эгнээгээр зөвшөөрөлгүй явлаа.`       |
  | `triangle`       | `Ослын зогсолтын тэмдгийг байрлуулсангүй.` |

- PR бүрийн өмнө: `npm run lint && npm run typecheck && npm test && npm run build` бүгд ногоон.

## Анхаарах эрсдэлүүд

Тест бүрээр бэхэлсэн, хэрэглэгчид хамгийн их тааралдах тохиолдлууд:

1. **Тестээс нээсэн түгжээтэй түвшинг давах.** Давсан нь хадгалагдах ёстой, "түгжээтэй" гэж
   гарах ёсгүй. 1-р ажлын `canOpenLevel` тест, 2-р ажлын гар шалгалт.
2. **`?q=` буруу утгатай** (`abc`, өөр түвшний асуулт, давхар `q`). Түгжээг алгасахгүй, ердийн дүрмээр
   ажиллана. 1-р ажлын `parseQuestionId`, `canOpenLevel` тест.
3. **Түвшингүй асуулт.** "Жолоодож үз" холбоос гарахгүй, эвдэрсэн холбоос үүсэхгүй. 3-р ажлын
   `questionSimLinks` тест.
4. **Гараар бичсэн 20 3D асуулт** (`id` нь `q9.39` хэлбэргүй). Холбоосгүй, алдаагүй. 3-р ажлын тест.
5. **Олон түвшинтэй бүлэг.** Ахицын дугаар давхардахгүй, дараагийн бүлгийнхтэй холилдохгүй
   (`position` ≤ 999). 1-р ажлын тест.

---

## 1-р үе шат: Суурь

### 1-р ажил: Асуулт ↔ түвшний холбоо ба хамрагдалтын тест

**Файлууд:**

- Засах: `src/lib/simLevels/types.ts` (`SimLevel`)
- Үүсгэх: `src/lib/simLevels/questionCoverage.ts`, `src/lib/simLevels/questionCoverage.test.ts`
- Засах: `src/lib/levels.ts`, `src/lib/levels.test.ts`

**Интерфейс:**

- Гаргана: `SimLevel.questions?: string[]` (тестийн сангийн дугаар, `'9.39'`)
- Гаргана: `DRIVABLE: readonly string[]`, `PENDING: readonly string[]` (`questionCoverage.ts`)
- Гаргана: `levelForQuestion(questionId: string): Level | null`
- Гаргана: `parseQuestionId(raw: string | string[] | undefined): string | null`
- Гаргана: `canOpenLevel(level: Level, passed: ReadonlySet<number>, questionId: string | null): boolean`

- [ ] **Алхам 1: Хамрагдалтын тест бичих** (`questionCoverage.test.ts`)

  ```ts
  const covered = SIM_LEVELS.flatMap((level) => level.questions ?? []);
  it('lists 489 drivable questions, each in the test bank', () => {
    expect(new Set(DRIVABLE).size).toBe(489);
    const bankIds = new Set(BANK.map((q) => q.id));
    expect(DRIVABLE.filter((id) => !bankIds.has(`q${id}`))).toEqual([]);
  });
  it('covers each question at most once, only drivable ones', () => {
    expect(covered.length).toBe(new Set(covered).size);
    expect(covered.filter((id) => !DRIVABLE.includes(id))).toEqual([]);
  });
  it('keeps every drivable question either covered or pending', () => {
    expect(PENDING.filter((id) => covered.includes(id))).toEqual([]);
    expect([...covered, ...PENDING].sort()).toEqual([...DRIVABLE].sort());
  });
  ```

- [ ] **Алхам 2:** `npm test -- questionCoverage` → FAIL (файл байхгүй).
- [ ] **Алхам 3:** `SimLevel`-д `questions?: string[]` нэмэх (тайлбар: "test bank ids this level
      teaches, e.g. '9.39'"). `questionCoverage.ts`-д `DRIVABLE`-ийг дизайны Хавсралтаас (мужийг
      дэлгэж) бичих, `PENDING = DRIVABLE`-тэй ижил жагсаалт. Мөр бүрт нэг бүлэг.
- [ ] **Алхам 4:** `npm test -- questionCoverage` → PASS.
- [ ] **Алхам 5: `levels.test.ts`-д тест нэмэх**

  ```ts
  it('finds the level that teaches a test question', () => {
    for (const level of SIM_LEVELS)
      for (const id of level.questions ?? []) expect(levelForQuestion(id)?.id).toBe(level.id);
    expect(levelForQuestion('99.1')).toBeNull();
    expect(levelForQuestion('q9.39')).toBeNull();
  });
  it('reads ?q= only in the bank id form', () => {
    expect(parseQuestionId('9.39')).toBe('9.39');
    expect(parseQuestionId(['9.39', '1.1'])).toBe('9.39');
    for (const bad of ['abc', '9', '9.39.1', 'q9.39', '', undefined])
      expect(parseQuestionId(bad)).toBeNull();
  });
  it('opens a locked level only for a question it teaches', () => {
    const locked = chapterLevels(14)[2];
    const teaching = { ...locked, sim: { ...locked.sim!, questions: ['14.11'] } };
    expect(canOpenLevel(locked, new Set(), null)).toBe(false);
    expect(canOpenLevel(teaching, new Set(), '14.11')).toBe(true);
    expect(canOpenLevel(teaching, new Set(), '14.12')).toBe(false);
    expect(canOpenLevel(chapterLevels(14)[0], new Set(), null)).toBe(true);
  });
  it('keeps every lesson number unique and inside its chapter', () => {
    const numbers = CHAPTERS.flatMap(({ index }) => chapterLevels(index).map((l) => l.number));
    expect(new Set(numbers).size).toBe(numbers.length);
    for (const level of SIM_LEVELS) expect(level.position).toBeLessThan(1000);
  });
  ```

  `chapterLevels(...)` түвшнийг тоогоор шалгадаг хуучин тестүүдийг (`toHaveLength(5)`,
  `TOTAL_LEVELS` 125) "хамгийн багадаа 5" болгож засна. Шинэ түвшин нэмэгдэх бүрт эвдрэхгүй.

- [ ] **Алхам 6:** `npm test -- levels` → FAIL.
- [ ] **Алхам 7:** `levels.ts`-д хэрэгжүүлэх. `levelForQuestion` нь эхлэх үед бүтээсэн
      `Map<string, Level>`-ээс хайна. `parseQuestionId` нь zod `z.string().regex(/^\d{1,2}\.\d{1,3}$/)`,
      массив бол эхнийх. `canOpenLevel` = `isLevelUnlocked(...)` эсвэл (`questionId` нь
      `level.sim?.questions`-д байгаа).
- [ ] **Алхам 8:** `npm test` → бүгд PASS (сүнсний 120 түвшин хэвээр).
- [ ] **Алхам 9:** Commit `feat: link simulation levels to the test questions they teach`.

### 2-р ажил: Тестээс ирсэн холбоос түгжээг алгасах

**Файлууд:**

- Засах: `src/app/simulation/[lesson]/page.tsx` (`searchParams`-ийг дамжуулна)
- Засах: `src/app/simulation/[lesson]/_features/LessonFeature.tsx`
- Засах: `src/app/simulation/[lesson]/_components/LevelSession.tsx` (`questionId: string | null` prop)
- Засах: `src/app/simulation/[lesson]/_lib/levelActions.ts`

**Интерфейс:**

- Хэрэглэнэ: `parseQuestionId`, `canOpenLevel` (1-р ажил)
- `recordLevelPass` оролт: `{ levelNumber, timeMs, questionId?: string | null }`

- [ ] **Алхам 1:** `LessonFeature({ params, searchParams })`: `questionId = parseQuestionId((await
  searchParams).q)`. `isLevelUnlocked`-ийн оронд `canOpenLevel(level, passed, questionId)`.
      `LevelSession`-д `questionId` дамжуулна.
- [ ] **Алхам 2:** `PassInput`-д `questionId: z.string().regex(/^\d{1,2}\.\d{1,3}$/).nullable().optional()`.
      Түгжээг `canOpenLevel(level, passed, parsed.data.questionId ?? null)`-оор шалгана.
- [ ] **Алхам 3:** `LevelSession` нь `recordLevelPass({ levelNumber, timeMs, questionId })` дуудна.
- [ ] **Алхам 4: Гар шалгалт.** Шинэ хэрэглэгчээр `/simulation/14.3?q=<14.3-ийн questions-ийн нэг>`
      нээгдэнэ, давахад "Хадгалагдлаа." гарна. `/simulation/14.3?q=abc` → газрын зураг руу
      шилжинэ. (1-р ажлын дараа ямар нэг түвшинд `questions` байхгүй бол энэ алхмыг 4-р ажлын
      дараа хийнэ.)
- [ ] **Алхам 5:** lint, typecheck, test, build ногоон. Commit
      `feat: open a level from its test question even if locked`.

### 3-р ажил: Түвшний дэлгэцэнд асуулт, тестэд "Жолоодож үз"

**Файлууд:**

- Үүсгэх: `src/lib/questionLinks.ts`, `src/lib/questionLinks.test.ts`
- Үүсгэх: `src/app/simulation/[lesson]/_components/CoveredQuestions.tsx`
- Засах: `LessonFeature.tsx`, `LevelSession.tsx`, `LevelBriefing.tsx`, `LevelResult.tsx`
- Засах (wless976-glitch хянана): `src/app/tests/play/_features/TopicTest.tsx`, `PictureTest.tsx`,
  `src/app/tests/play/_components/AnswerFeedback.tsx`, `ResultCard.tsx`

**Интерфейс:**

- Гаргана: `type CoveredQuestion = { id: string; text: string; answer: string; explanation: string }`
- Гаргана: `coveredQuestions(sim: SimLevel): CoveredQuestion[]` (`BANK`-аас, `questions`-ийн дарааллаар)
- Гаргана: `questionSimLinks(questions: Question[]): Record<string, string>` — түлхүүр нь
  `Question.id` (`'q9.39'`), утга нь `/simulation/<level.id>?q=9.39`. Түвшингүй асуулт ороогүй.
- `questionLinks.ts` нь `BANK`-ийг импортлодог тул зөвхөн сервер компонентоос дуудна.

- [ ] **Алхам 1: Тест** (`questionLinks.test.ts`): `SIM_LEVELS`-ээс `questions`-тай түвшин олж
      `coveredQuestions` нь яг тэр тоотой, `answer` нь `options[answer]`-тай тэнцүү.
      `questionSimLinks(QUESTIONS)`-ийн түлхүүр бүр `q\d+\.\d+` хэлбэртэй, утга бүр
      `levelForQuestion`-оор олдсон түвшин рүү заана. Гараар бичсэн 20 асуулт (`id`
      `q\d+\.\d+` биш) түлхүүрт байхгүй.
- [ ] **Алхам 2:** `npm test -- questionLinks` → FAIL. **Алхам 3:** хэрэгжүүлэх. **Алхам 4:** PASS.
- [ ] **Алхам 5:** `CoveredQuestions({ questions, showAnswers }: { questions: CoveredQuestion[];
  showAnswers: boolean })`: гарчиг "Тестийн асуулт", мөр бүр `9.39 — <text>`. `showAnswers` үед
      доор нь "Зөв хариулт: <answer>" ба тайлбар. Хоосон бол юу ч зурахгүй.
- [ ] **Алхам 6:** `LessonFeature` → `coveredQuestions(level.sim)` → `LevelSession` → `LevelBriefing`
      (`showAnswers={false}`), `LevelResult` (`showAnswers`).
- [ ] **Алхам 7:** `TopicTest` → `simLinks={questionSimLinks(questions)}` → `PictureTest` →
      `AnswerFeedback` (`driveHref?: string`, байвал "🚗 Жолоодож үз" холбоос) ба `ResultCard`
      (мөр бүрийн төгсгөлд "🚗" холбоос). Хуучин `simHref` бүлгийн холбоос хэвээр.
- [ ] **Алхам 8:** Гар шалгалт: асуултад хариулахад холбоос гарна, дарахад түвшин нээгдэж
      даалгаварт асуулт харагдана. Утас дээр (≤ 640 px) давхцахгүй. Дэлгэцийн зургийг PR-д.
- [ ] **Алхам 9:** Commit `feat: drive a test question from the test and see it in the level`.

### 4-р ажил: Хуучин 120 түвшинг асуулттай холбох

**Файлууд:** `src/lib/simLevels/chapter01.ts` … `chapter24.ts`, `questionCoverage.ts` (`PENDING`)

- [ ] **Алхам 1:** Бүлэг бүрийн 5 түвшин тус бүрийг тэр бүлгийн (болон бусад бүлгийн) `PENDING`
      асуулттай харьцуулна. Асуулт тэр түвшинд орох нөхцөл: **замын байрлал ижил, асуултын зөв
      хариулт нь түвшний давах үйлдэлтэй ижил**. Эргэлзээтэй бол оруулахгүй, `PENDING`-д үлдээнэ.
- [ ] **Алхам 2:** `questions: [...]` бичиж, `PENDING`-ээс хасна.
- [ ] **Алхам 3:** `npm test` → хамрагдалт, сүнс ногоон.
- [ ] **Алхам 4:** PR-ийн тайлбарт "түвшин → асуултууд" хүснэгт. 300 мөрөөс давбал 1–12, 13–24
      бүлэг гэж хоёр PR болгоно. Commit `feat: name the test questions each level already teaches`.

---

## Бүлгийн түвшин бичих журам (5–N-р ажил бүрд)

Нэг ажил = нэг бүлэг (эсвэл бүлгийн хэсэг) = ≤ 10 шинэ түвшин = нэг PR.

1. Тухайн бүлгийн `PENDING` асуулт бүрийг сангаас уншина (`q`, `o`, `a`, `e`, `scene`).
2. Хөдөлгүүрт байхгүй хэсэг (3-р үе шатын хүснэгт) шаардсан асуултыг алгасна, `PENDING`-д үлдэнэ.
3. Үлдсэнийг **(замын байрлал, зөв үйлдэл)**-ээр бүлэглэнэ, бүлэг бүр = нэг түвшин.
4. Түвшин бүр: `id` `'<бүлэг>.<position>'`, `questions`, `title`, `task` (шалгах бүх дүрмийг нэрлэнэ),
   `law`, `tiles`, `player`, `traffic`/`walkers`, `rules`, `flaw`, `flawReason`. "Болно" гэсэн
   хариулттай асуултад сүнс тэр үйлдлийг хийж давна, `flaw` нь тухайн нөхцөл байдлын өөр алдаа.
5. Бүлгийн файл 350 мөр хүрвэл `src/lib/simLevels/chapterNN/` хавтас болгож, `index.ts` нь
   `CHAPTER_NN`-ийг нэгтгэнэ (`simLevels/index.ts` өөрчлөгдөхгүй).
6. `PENDING`-ээс хасна. `npm test` → сүнс + хамрагдалт ногоон.
7. Шинэ түвшин бүрийг `npm run dev`-ээр нэг удаа давж, нэг удаа зориуд алдана. Дэлгэцийн зураг PR-д.
8. PR-ийн тайлбарт нэгтгэлийн хүснэгт: `түвшин | асуултууд | давах үйлдэл | flaw`.
9. Нэг commit: `feat: chapter N levels for test questions (part K)`.

## 2-р үе шат: Одоогийн хөдөлгүүрээр (~259 асуулт)

Тоо нь түлхүүр үгээр тооцсон ойролцоо утга. Журмын 2-р алхам эцсийн хуваарийг гаргана.

| Ажил  | Бүлэг                      | Асуулт (ойролцоо) | Гол сэдэв                                                           |
| ----- | -------------------------- | ----------------- | ------------------------------------------------------------------- |
| 5–7   | 14                         | 52                | гэрэл, сум, зохицуулагч, гол зам, адил замын уулзварт зам тавих     |
| 8–9   | 5                          | 40                | заах тэмдэг (чигээрээ, зүүн, баруун), "Зам тавьж өг", хурдны тэмдэг |
| 10–11 | 9                          | 38                | эгнээ сонгох, эргэх байрлал, зам тавих                              |
| 12–13 | 7                          | 31                | гэрлэн дохио, нэмэгдэл сум, зохицуулагчийн дохио                    |
| 14    | 10                         | 20                | эгнээгээр явах, зай барих                                           |
| 15    | 16                         | 14                | гарам: гэрэл, хаалт, хаана зогсох                                   |
| 16    | 8, 11                      | 18                | осол дохио, чиг заах дохио, хурдны хязгаар                          |
| 17    | 15, 17, 18                 | 19                | явган хүн, гэрэл, хороолол                                          |
| 18    | 1, 3, 4, 6, 13, 21, 22, 24 | 27                | бусад жижиг бүлгүүд                                                 |

## 3-р үе шат: Хөдөлгүүрийн шинэ хэсгүүд

Хэсэг бүр хоёр ажил: **(а) хөдөлгүүр**, **(б) түүний түвшнүүд** (дээрх журмаар, зөвхөн тэр хэсгийг
шаардсан асуултууд). Хэсэг бүрийн хөдөлгүүрийн ажил:

- `types.ts`: шинэ талбар, `RuleId`, `GhostFlaw`.
- `_lib/map`: эгнээний граф, бүс. `_lib/judge`: дүрэм, шалтгааны текст (Нийтлэг шаардлага).
- `ghost.ts`: сүнсний шинэ үйлдэл ба `flaw`.
- 3D: шинэ хэсгийн дүрслэл, файл тус бүр нэг компонент.
- Тест: дүрэм тус бүрд давах ба унах нэг тохиолдол (`rules.test.ts`-ийн хэв маяг), хуучин бүх
  сүнсний тест ногоон хэвээр.
- 300 мөрөөс давбал логик ба 3D-г тусдаа PR болгоно.

| Дараалал | Хэсэг                                          | Асуулт | Тодорхойлолт                                                                                                                                                            |
| -------- | ---------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 19–20    | Зогсох газрын дүрэм                            | 71     | phase-2 1-р ажил. Одоогийн `StopGoal`-ийг өргөтгөнө: `stopZone` (гарцаас 5 м, уулзвараас 20 м, гарамаас 100 м, хашааны гарцаас 10 м, буудал, тэмдгийн бүс, гүүр/хонгил) |
| 21–22    | Замын тэмдэглэл                                | 26     | phase-2 2-р ажил: `solidLine`, `noEntry`, `busLane`, хослол шугам, штрихлэсэн арал                                                                                      |
| 23–24    | Гүйцэж түрүүлэх                                | 40     | phase-2 4-р ажил: `overtakeBan`, `letOvertake`                                                                                                                          |
| 25–26    | Буцаж эргэх, ухрах                             | 44     | phase-2 5-р ажил: `uTurn`, `reverse`                                                                                                                                    |
| 27–28    | Хашаа, шатахуун түгээх станц, зогсоолын талбай | 22     | phase-2 10-р ажлын `driveway` + замын хажуугийн талбай. Дүрэм: `yieldVehicle`, `yieldPedestrian`                                                                        |
| 29–30    | 3 эгнээтэй зам, сөрөг дунд эгнээ               | 20     | `RoadTile.lanes: 3` (дунд эгнээ хоёр чиглэлд). Дүрэм `middleLane`                                                                                                       |
| 31–32    | Хөвөө                                          | 15     | `RoadTile.shoulder?: boolean` (2.5 м). Дүрэм `shoulder` (хөвөөгөөр явах); хөвөөнд зогсох нь `StopGoal`                                                                  |
| 33–34    | Гүүр, хонгил, өгсүүр, тойруу                   | 31     | `RoadTile.feature?: 'bridge' \| 'tunnel' \| 'crest' \| 'bend'`. Тэнд `overtakeBan`, `uTurn`, `reverse`, `stopZone` автоматаар асна                                      |
| 35–36    | Тууш зам                                       | 9      | phase-2 11–12-р ажил                                                                                                                                                    |
| 37–38    | Дугуйн эгнээ, дугуйчин                         | 8      | `RoadTile.bikeLane?: boolean`, `TrafficDef.kind: 'bike'`. Дүрэм `bikeLane`                                                                                              |
| 39–40    | Ослын зогсолтын тэмдэг                         | 6      | `T` товч (дизайн: зогссон, осол дохио асаалттай үед). `StopGoal.triangleM?: number`. Дүрэм `triangle`                                                                   |
| 41–42    | Тойрог                                         | 5      | phase-2 6–7-р ажил                                                                                                                                                      |

Сүүлийн ажлын дараа `PENDING` хоосон байна. Тэр PR-д `questionCoverage.test.ts`-д
`expect(PENDING).toEqual([])` нэмнэ.

## Дуусгах шалгуур

- `PENDING` хоосон, 489 асуулт бүгд түвшинтэй.
- Тестийн асуулт бүрийн хариултын дараа "Жолоодож үз" гарч, түвшин нээгдэнэ.
- Бүх сүнсний тест, lint, typecheck, build ногоон.

## Явц (2026-12-14, `feat/question-coverage`)

489 асуултаас **262** нь түвшинтэй, **227** нь `PENDING`-д үлдсэн. `PENDING` хоосон болоогүй тул
`expect(PENDING).toEqual([])` хараахан нэмээгүй.

Хийгдсэн хөдөлгүүрийн хэсгүүд:

| Хэсэг                    | Юу нэмэгдсэн                                                    | Түвшин                     |
| ------------------------ | --------------------------------------------------------------- | -------------------------- |
| Зогсох газар             | `StopGoal.bannedM` (улаан бүс), `badStop`                       | 13.6–13.10, 16.8, 16.9     |
| 3 эгнээ                  | `lanes: 3`, `rightLane` хамгийн зүүн эгнээнд                    | 10.9–10.11                 |
| Гүйцэх                   | `SimLevel.passing`, `RouteDef.pass`, `solidLine`, `badOvertake` | 12.6–12.11, 18.6           |
| Буцаж эргэх (замын дунд) | `RouteDef.uTurnAtM`, `noUTurnM`, `badUTurn`                     | 5.17, 6.6, 9.10–9.12, 19.6 |
| Гүүр, хонгил             | `RoadTile.feature`                                              | 9.12, 12.11, 13.10         |
| Хурдны доод хязгаар      | `RoadTile.minKmh`, `minSpeed`, `crawl`                          | 5.18                       |
| "Зогс" тэмдэг            | `fullStop`, `rollStop`                                          | 5.19, 16.10                |
| Нэмэгдэл ногоон сум      | `LightDef.arrow`                                                | 14.24–14.26                |

Үлдсэн хэсгүүд (дараагийн PR-ууд):

- нэг чигийн зам, автобусны эгнээ;
- хашаа, шатахуун түгээх станцын гарц;
- хөвөө, ухрах, тойрог, дугуйн эгнээ, ослын тэмдэг;
- уулзвар дээр буцаж эргэх;
- гол зам эргэдэг уулзвар;
- түгжрэлтэй уулзвар;
- саад тойрох (эсрэг урсгалд зам тавих);
- анивчсан шар гэрэл;
- өгсүүр, тойруу.
