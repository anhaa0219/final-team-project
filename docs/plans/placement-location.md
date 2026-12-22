# Түвшин тогтоох тест: нас ба байршил (төлөвлөгөө)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Зорилго:** Түвшин тогтоох тестийн эхлэл маягтад нас ба «Дүүрэг эсвэл сум, аймаг» нэмж, хадгалж,
админд харуулах.

**Бүтэц:** Аймаг/нийслэл → сум/дүүрэг жагсаалт нэг цэвэр файлд (`src/lib/places.ts`), хөтөч ба сервер
хоёулаа үүнийг ашиглана. `PlacementForm` (zod) хосыг шалгана. `placement_tests`-д null байж болох 3
багана нэмнэ.

**Технологи:** Next.js 16, TypeScript, zod, Drizzle (Supabase Postgres), Tailwind.

**Дизайн:** `docs/design/placement-location.md`

Ажлын branch: `feat/placement-location`. Дуусахад бүгдийг **нэг commit** болгож `origin/Ankh` руу
fast-forward push (хэрэглэгчийн сонголт).

## Ерөнхий хязгаарлалт

- Шошго яг: «Нас», «Дүүрэг эсвэл сум, аймаг». Бүх текст монголоор.
- Нас: бүхэл тоо, 14–90. Бүх 4 талбар заавал. Сервер аймаг + сум/дүүргийн **хосыг** шалгана.
- Эхний сонголт: «Улаанбаатар» эхэнд, дараа нь 21 аймаг (цагаан толгойн дараалал). Улаанбаатар → 9
  дүүрэг, аймаг → тухайн аймгийн сумд (нийт 330).
- Repo-д тест файл хадгалахгүй: шалгах скрипт/тестийг scratch хавтаст бичиж, дараа нь устгана.
- Файл бүр ≤ 350 мөр, `any` хориотой, `console.error`-оос өөр console байхгүй.
- Хуучин мөрүүд (нас, байршилгүй) эвдрэхгүй: шинэ багана бүгд null байж болно.

## Анхаарах эрсдэл (Review Focus)

1. **Байршуулах дараалал:** шинэ код багана үүсэхээс өмнө ажиллавал `startPlacement`-ийн insert,
   `readPlacement`-ийн select унаж, хэн ч тест эхлүүлж чадахгүй. Багана нэмэх нь хуучин кодод
   хор хөнөөлгүй тул `drizzle-kit push`-ийг main руу merge хийхийн **өмнө** хийнэ (Ажил 2, алхам 4).
   Энэ нь «merge-ийн дараа push» багийн дүрмээс зөрөх тул хэрэглэгчээр батлуулна.
2. **Аймаг солиход хуучин сум үлдэх:** «Архангай + Баянгол» илгээгдэх → сервер татгалзана, UI дүүрэг/сумыг
   хоосолно (Ажил 1 тест, Ажил 3 гар шалгалт).
3. **Ижил нэртэй газар:** «Булган» сум олон аймагт, «Сүхбаатар» нь дүүрэг ч, аймаг ч, сум ч. Зөвхөн
   нэрийг биш хосыг шалгана (Ажил 1 тест).
4. **Насны буруу утга:** `''`, `'abc'`, `'13'`, `'91'`, `'17.5'` татгалзана; `'17'` → 17 (Ажил 1 тест).
5. **Нас, байршилгүй хуучин мөр:** админ хүснэгт «—» харуулна, статистик эвдрэхгүй (Ажил 4).

---

### Ажил 1: Газрын жагсаалт ба маягтын дүрэм

**Файлууд:**

- Үүсгэх: `src/lib/places.ts`
- Өөрчлөх: `src/lib/placementRules.ts`
- Шалгах (scratch, repo-д биш): `<scratch>/places.test.ts`, `<scratch>/vitest.config.mts`

**Интерфейс:**

- Гаргана: `CAPITAL = 'Улаанбаатар'`; `PROVINCES: readonly string[]` (22, УБ эхэнд);
  `districtsOf(province: string): readonly string[]` (мэдэгдэхгүй бол `[]`);
  `isPlace(province: string, district: string): boolean`; `MIN_AGE = 14`, `MAX_AGE = 90`;
  `PlacementForm` → `{ name: string; phone: string; age: number; province: string; district: string }`.

- [ ] **Алхам 1: Жагсаалтыг цуглуулах.** Эх сурвалж: монгол Википедиагийн аймаг бүрийн хуудас
      («Засаг захиргааны хуваарь»), Үндэсний статистикийн хороо (1212.mn)-той тулгана. Нэрийг
      «сум»/«дүүрэг» үггүй, кирилээр («Эрдэнэбулган», «Хан-Уул», «Шарын гол»). Хүлээгдэж буй тоо:
      Архангай 19, Баян-Өлгий 14, Баянхонгор 20, Булган 16, Говь-Алтай 18, Говьсүмбэр 3, Дархан-Уул 4,
      Дорноговь 14, Дорнод 14, Дундговь 15, Завхан 24, Орхон 2, Өвөрхангай 19, Өмнөговь 15, Сүхбаатар 13,
      Сэлэнгэ 17, Төв 27, Увс 19, Ховд 17, Хөвсгөл 23, Хэнтий 17 = **330**. Улаанбаатар: Багануур,
      Багахангай, Баянгол, Баянзүрх, Налайх, Сонгинохайрхан, Сүхбаатар, Хан-Уул, Чингэлтэй. Албан ёсны
      эх сурвалж өөр тоо өгвөл түүнийг дагаж, файлын толгойд тэмдэглэнэ.

- [ ] **Алхам 2: Шалгах тестийг scratch-д бичих** (`@` → төслийн `src` alias-тай тусдаа config):

```ts
expect(PROVINCES).toHaveLength(22);
expect(PROVINCES[0]).toBe('Улаанбаатар');
expect(districtsOf('Улаанбаатар')).toHaveLength(9);
expect(PROVINCES.slice(1).reduce((n, p) => n + districtsOf(p).length, 0)).toBe(330);
PROVINCES.forEach((p) => expect(new Set(districtsOf(p)).size).toBe(districtsOf(p).length));
expect(isPlace('Улаанбаатар', 'Баянгол')).toBe(true);
expect(isPlace('Архангай', 'Баянгол')).toBe(false);
expect(isPlace('Ховд', 'Булган')).toBe(true);
expect(isPlace('Улаанбаатар', 'Булган')).toBe(false);
expect(isPlace('Улаанбаатар', 'Сүхбаатар')).toBe(true); // дүүрэг
expect(isPlace('Сэлэнгэ', 'Сүхбаатар')).toBe(true); // сум
expect(isPlace('Орхон', 'Сүхбаатар')).toBe(false);
expect(districtsOf('Байхгүй аймаг')).toEqual([]);
const ok = {
  name: 'Бат',
  phone: '9911 2233',
  age: '17',
  province: 'Архангай',
  district: 'Эрдэнэбулган',
};
expect(PlacementForm.parse(ok)).toEqual({ ...ok, phone: '99112233', age: 17 });
for (const age of ['', 'abc', '13', '91', '17.5'])
  expect(PlacementForm.safeParse({ ...ok, age }).success).toBe(false);
expect(PlacementForm.safeParse({ ...ok, district: 'Баянгол' }).success).toBe(false);
```

- [ ] **Алхам 3: Ажиллуулж унахыг харах:** `npx vitest run --config <scratch>/vitest.config.mts` → FAIL
      («places» олдохгүй).

- [ ] **Алхам 4: `src/lib/places.ts` бичих.** Prettier урт массивыг мөр бүрт нэг нэр болгож 350 мөр
      давуулах тул аймаг бүрийн сумдыг **нэг мөр текст** болгож хадгална:
      `const SUMS: Record<string, string> = { Архангай: 'Батцэнгэл, Булган, …', … }`, `districtsOf`
      нь `', '`-ээр хуваана. Толгойд эх сурвалж, огноо. `placementRules.ts`-д `MIN_AGE`, `MAX_AGE`,
      `PlacementForm`-д `age: z.coerce.number().int().min(MIN_AGE).max(MAX_AGE)`, `province`, `district`
      (`z.string().max(40)`) + `.refine((form) => isPlace(form.province, form.district))`.

- [ ] **Алхам 5: Дахин ажиллуулах** → PASS. `npm run lint && npm run typecheck` → алдаагүй.

- [ ] **Алхам 6: Commit:** `git add src/lib/places.ts src/lib/placementRules.ts && git commit -m "feat: Mongolian provinces and districts list, age and place in the placement form rules"`

### Ажил 2: Схем ба серверийн үйлдэл

**Файлууд:** Өөрчлөх: `src/db/schema.ts`, `src/app/placement/_lib/actions.ts`

**Интерфейс:**

- Хэрэглэнэ: `PlacementForm` (Ажил 1).
- Гаргана: `placementTests.age` (integer, null), `.province` (text, null), `.district` (text, null).

- [ ] **Алхам 1:** `placementTests`-д `age: integer('age')`, `province: text('province')`,
      `district: text('district')` (notNull-гүй). Хүснэгтийн тайлбарт нас, байршлыг нэмнэ.
- [ ] **Алхам 2:** `startPlacement`: `...parsed.data` аль хэдийн шинэ талбаруудыг хадгална. Алдааны
      мессежийг: «Нэр, 8 оронтой утасны дугаар, нас (14–90), дүүрэг эсвэл сум, аймгаа оруулна уу.»
- [ ] **Алхам 3:** `npm run typecheck && npm run lint` → алдаагүй.
- [ ] **Алхам 4 (ship хийхээс өмнө, хэрэглэгч баталсны дараа):** багийн чатад схемийн өөрчлөлтийг
      зарлаж, `npm run db:push` (зөвхөн 3 багана нэмэгдэхийг drizzle-kit-ийн тайлбараас шалгана).
- [ ] **Алхам 5: Commit:** `feat: save age, province and district with the placement test`

### Ажил 3: Эхлэл маягт ба нууцлал

**Файлууд:**

- Үүсгэх: `src/app/placement/_components/LocationSelect.tsx` (`'use client'`)
- Өөрчлөх: `src/app/placement/_components/PlacementStart.tsx`,
  `src/app/privacy/_components/PrivacyPolicy.tsx`

**Интерфейс:**

- Хэрэглэнэ: `PROVINCES`, `districtsOf`, `CAPITAL` (Ажил 1), `MIN_AGE`, `MAX_AGE`.
- Гаргана: `LocationSelect({ fieldClass }: { fieldClass: string })` — `<select name="province">` ба
  `<select name="district">`.

- [ ] **Алхам 1: `LocationSelect`.** Шошго «Дүүрэг эсвэл сум, аймаг». Эхний сонголт: хоосон
      «Аймаг, нийслэл» + `PROVINCES`. Хоёрдахь: хоосон «Дүүрэг, сум» + `districtsOf(province)`, текст нь
      `Баянгол дүүрэг` / `Эрдэнэбулган сум` (утга нь зөвхөн нэр). Аймаг сонгоогүй бол хоёрдахь
      `disabled`; аймаг солиход хоёрдахь `''` болно. Хоёулаа `required`. Утсан дээр дээш доош, `sm`-ээс
      хажуу хажуудаа. `<option>` бараан дэвсгэртэй (цагаан дээр цагаан текст гарахгүй).
- [ ] **Алхам 2: `PlacementStart`.** Утасны доор «Нас» (`type="number"`, `inputMode="numeric"`,
      `min`/`max` = 14/90, `required`), түүний доор `LocationSelect`. `submitForm` нь `age`, `province`,
      `district`-ийг `startPlacement`-д дамжуулна.
- [ ] **Алхам 3: Нууцлал.** «Түвшин тогтоох тест» мөр: «тест эхлэхэд оруулсан нэр, утасны дугаар,
      нас, амьдардаг дүүрэг эсвэл сум, аймаг, тестийн оноо. Бид эдгээрийг сургалт, Premium багцын
      талаар тантай холбогдох, мөн аль нас, нутгийн хүмүүст хүрч байгаагаа ойлгоход л ашиглана.»
- [ ] **Алхам 4: Шалгах.** `npm run lint && npm run typecheck && npm run build`. `npm run dev`,
      free хэрэглэгчээр `/placement`: аймаг сонгоход сумд гарна; аймаг солиход сум хоосорно; нас 13 →
      хөтөч зогсооно; бүгдийг бөглөөд тест эхэлнэ, мөр DB-д нас, байршилтай. Утасны хэмжээнд **босоо ба
      хэвтээ** хоёуланд нь маягт бүтэн харагдаж, гүйлгэж болно.
- [ ] **Алхам 5: Commit:** `feat: ask age and district or sum, aimag on the placement start form`

### Ажил 4: Админ хүснэгт

**Файлууд:** Өөрчлөх: `src/app/admin/_lib/stats/placementStats.ts`,
`src/app/admin/_lib/loadAdminData.ts`, `src/app/admin/_components/PlacementTable.tsx`

**Интерфейс:** `PlacementRow`-д `age: number | null; province: string | null; district: string | null`.

- [ ] **Алхам 1:** `PlacementRow` төрөл ба `loadPlacements`-ийн select-д 3 талбар нэмнэ.
- [ ] **Алхам 2:** `HEADINGS`: `['Нэр', 'Утас', 'Нас', 'Байршил', 'Оноо', 'Түвшин', 'Огноо', 'Төлсөн']`.
      Нас: `age ?? '—'`. Байршил: `district` ба `province` хоёулаа байвал «Баянгол, Улаанбаатар», үгүй бол
      «—». Хүснэгтийн `min-w`-г шинэ баганад тааруулна.
- [ ] **Алхам 3: Шалгах.** `npm run lint && npm run typecheck && npm run build`. `/admin`-ийн тестийн
      хэсэгт хуучин мөр «—», шинэ мөр нас, байршилтай; статистик, график өөрчлөгдөөгүй.
- [ ] **Алхам 4: Commit:** `feat: show age and place in the admin placement list`

## Дуусгах

1. Бүх commit-ийг нэг болгож (squash) `origin/Ankh` дээр суурилуулна; `origin/main`-тай давхцсан файл
   байхгүйг шалгана; `git push origin HEAD:refs/heads/Ankh` (force хийхгүй). 300 мөрөөс давбал хэлнэ.
2. Main руу merge хийхээс өмнө Ажил 2, алхам 4 (`db:push`) хийгдсэн байх ёстой.
3. Scratch тест, config-ийг устгана.
