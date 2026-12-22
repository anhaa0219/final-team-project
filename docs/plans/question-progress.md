# 800 тестийн ахиц (төлөвлөгөө)

Дизайн: `docs/design/question-progress.md`. Branch: `feat/question-progress`; дуусахад нэг commit болгож
`origin/Ankh` руу. Repo-д тест файл хадгалахгүй: scratch vitest + lint + typecheck + build.

## Ажлууд

1. **Схем ба дүрэм**
   - `src/db/schema.ts`: `questionProgress` = `question_progress` (`user_id` text, `question_id` text,
     `solved_at` timestamptz default now, PK хоёул), `.enableRLS()`.
   - `src/lib/questions/progressRules.ts` (цэвэр): `SolvedInput` (zod: `questionId` string ≤ 40,
     `picked` int 0–9); `isRightPick(questionId, picked): boolean` (үл мэдэгдэх id → false);
     `topicOf(questionId): number | null`; `countSolved(questions, solved: ReadonlySet<string>): number`.
   - Scratch тест: зөв/буруу сонголт, үл мэдэгдэх id, `countSolved`.
2. **Сервер**
   - `src/lib/questionProgress.ts` (server-only): `getSolvedQuestions(userId): Promise<Set<string>>`
     (алдаа → хоосон), `saveSolvedQuestion(userId, questionId): Promise<boolean>` (`onConflictDoNothing`).
   - `src/app/tests/play/_lib/actions.ts`: `saveSolved(input: unknown): Promise<{ saved: boolean }>` —
     zod → `auth()` → `isRightPick` → `getAccess()`: `unknown` бол хадгалахгүй, `free` бол зөвхөн
     үнэгүй сэдэв → хадгалах.
3. **Тест дэлгэц:** `PictureTest`: зөв сонголтод, `isRandom` биш бол `saveSolved`-ийг дуудна (хүлээхгүй,
   алдааг үл тооно).
4. **Хэрэглэгчийн ахиц**
   - `src/app/tests/_components/TestsProgress.tsx`: «N / 800 асуулт», хувь, зурвас.
   - `TopicGrid`: шийдсэн set-ийг уншиж, карт дээр нь `TestsProgress`; `TopicRow`-д `solved` prop
     («12 / 40», бүгд бол ✓).
   - `QuestionList` / `QuestionCard`: «12 / 40 зөв», дууссан картанд ✓.
5. **Админ:** `loadAdminData`-д `question_progress`-ийг хэрэглэгчээр тоолох (алдаа → notice);
   `UserRow.questionsSolved`; `UserTable`-д «800 тест» багана.

## Шалгах

`npm run lint && npm run typecheck && npm run build`; scratch тест. `db:push`-ийн дараа: сэдэвт зөв
хариулахад жагсаалтад ✓, /tests дээр тоо нэмэгдэнэ, /admin-д тоо; «Шалгалтын тест»-д тоо нэмэгдэхгүй.
