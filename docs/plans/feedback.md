# Санал хүсэлт ба шинэчлэлт — төлөвлөгөө

**Spec:** `docs/design/feedback.md`

## Ажлууд

1. **Хүснэгт** — `src/db/schema.ts`: `feedback` (`id` serial, `user_id`, `message`, `page_path`,
   `created_at`, индекс `(user_id, created_at)`). Supabase-д нэмэх (зөвхөн шинэ хүснэгт).
2. **Серверийн үйлдэл** — `src/lib/feedback.ts` (`'use server'`): zod (`message` 1–1000, `pagePath`
   ≤ 200, `/`-ээр эхэлнэ), `auth()`-ээс `userId`, 10 мин/5 хязгаар, `try/catch`, түүхий алдаа харуулахгүй.
3. **Товч + цонх** — `src/components/feedback/FeedbackButton.tsx` (нээх/хаах, нэвтэрсэн эсэх, машин
   барих хуудсанд нуух) ба `FeedbackForm.tsx` (талбар, илгээх, төлөв).
4. **Хувилбар** — `next.config.ts` `env.APP_VERSION`; `src/app/api/version/route.ts` (статик JSON).
5. **Шинэчлэлт харагч** — `src/components/update/UpdateWatcher.tsx`: 60 с тутамд + `visibilitychange`,
   завгүй хуудсанд хүлээнэ, `LoadingScreen` "Шинэчлэлт хийгдэж байна…" → `location.reload()`.
6. **Холбох** — `src/app/layout.tsx`: хоёуланг `<Suspense>` дотор render хийнэ (бизнес логикгүй).

## Шалгах

- `npm run lint && npm run typecheck && npm run build`.
- Хөтөч: `/menu` дээр товч харагдана, илгээхэд Supabase-д мөр нэмэгдэнэ; `/simulation/<хичээл>` дээр
  харагдахгүй; нэвтрээгүй үед харагдахгүй.
- `/api/version` нь build-ийн дугаар буцаана; хувилбар өөрчлөгдсөн мэт дуурайхад дэлгэц гарч дахин ачаална.
