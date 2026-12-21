# Түвшин тогтоох тест (төлөвлөгөө)

Дизайн: `docs/design/placement-test.md`. Нэг branch (`Ankh`), нэг commit (хэрэглэгчийн сонголт).
Repo-д тест файл хадгалахгүй: lint + typecheck + build + гараар шалгана.

## Ажлууд

1. **Хуваалцах хэсгийг дээш зөөх** (2+ route ашиглана): `QuestionPanel`, `SignGallery`, `SignInset`,
   `SignPicture`, `TestHeader`, `AnswerCircles` → `src/components/test/`; `stage.ts`, `insetBoards.ts`,
   `pickRandom.ts` → `src/lib/test/`. `/tests/play`-ийн импортуудыг шинэчилнэ. Үйл ажиллагаа өөрчлөгдөхгүй.
2. **Схем:** `placement_tests` (`user_id` PK, `name`, `phone`, `question_ids` jsonb, `correct` int null,
   `started_at`, `finished_at`), RLS. Merge болсны дараа `drizzle-kit push`.
3. **Дүрэм ба өгөгдөл:**
   - `src/lib/placementRules.ts` (цэвэр): `PLACEMENT_SIZE = 20`, `PASS_SCORE = 18`, `NEAR_SCORE = 14`,
     `gradePlacement(correct) → 'passed' | 'near' | 'low'`, `countCorrect(questions, answers)`,
     `PlacementForm` (zod: нэр 2–60, утас → зөвхөн цифр, +976 хасна, яг 8 цифр),
     `PlacementAnswers` (zod: 20 хүртэл `int | null`).
   - `src/lib/placement.ts` (server-only): `readPlacement(userId)` (`undefined` = DB алдаа),
     `needsPlacement()` (free + дуусаагүй; алдаа/unknown үед false).
4. **Албадах:** `src/components/placement/PlacementRedirect.tsx` (async: `needsPlacement()` бол
   `redirect('/placement')`). `menu`, `tests`, `simulation`-д нимгэн `layout.tsx`: `children` +
   `<Suspense fallback={null}><PlacementRedirect /></Suspense>` (бусдыг удаашруулахгүй).
   `proxy.ts`-д `/placement(.*)` хамгаалалт.
5. **`/placement` route:**
   - `page.tsx` нимгэн; `_features/PlacementFeature.tsx` (server): эрх шалгах → эхлэл / тест / `/menu`.
   - `_lib/actions.ts`: `startPlacement(input)`, `finishPlacement(input)` — zod, `auth()`, try/catch,
     давхар илгээлтэд хадгалсан үр дүнгээ буцаана.
   - `_lib/examQuestions.ts`: хадгалсан id → асуулт, хөтөч рүү зөв хариулт/тайлбаргүй.
   - `_components/PlacementStart.tsx` (нэр/утасны форм), `_features/PlacementExam.tsx` +
     `_hooks/usePlacementExam.ts` (хариу харуулахгүй, 20 мин, цаг дуусвал илгээнэ),
     `_components/PlacementResult.tsx` (3 түвшин + Premium хайрцаг + «Үнэгүйгээр үргэлжлүүлэх»).
6. **Нууцлал:** `/privacy`-д нэр, утасны мөр.

## Шалгах

`npm run lint && npm run typecheck && npm run build`. Хүснэгт push хийсний дараа: free хэрэглэгч
`/menu` → `/placement`; форм буруу утсанд алдаа; 20 асуулт хариу харуулахгүй; 18 / 15 / 10 зөвд зөв
өнгө, текст; дахин ороход `/menu`; төлсөн хэрэглэгч, админд гарахгүй.
