# Админ самбар: санал хүсэлт — төлөвлөгөө

**Spec:** `docs/design/admin-feedback.md` · Нэг PR (`feat/admin-feedback`), 300 мөрөөс бага.

## Ажлууд

1. **Харагдац** — `src/app/admin/_lib/filters.ts`: `parseView` `'feedback'`-г танина (тест эхэлж).
2. **Огноо цаг** — `src/app/admin/_lib/format.ts`: `formatDateTime` → `2026-12-17 10:42`
   (Улаанбаатарын цаг, тест эхэлж).
3. **Илгээгчтэй холбох** — `src/app/admin/_lib/feedbackViews.ts`: мессеж бүрт Clerk хэрэглэгчийн нэр,
   имэйл (олдохгүй бол `user_id`), шинэ нь эхэндээ (цэвэр функц, тест эхэлж).
4. **Унших** — `src/app/admin/_lib/loadAdminData.ts`: `feedback` хүснэгтээс сүүлийн 500, `try/catch`,
   алдаа гарвал мэдэгдэл; `AdminData.feedback`.
5. **Жагсаалт** — `src/app/admin/_components/FeedbackList.tsx` (картууд, хоосон үед "Санал хүсэлт алга").
6. **Холбох** — `src/app/admin/_features/AdminDashboard.tsx`: гурав дахь таб + харагдац.

## Шалгах

- `npm run lint && npm run typecheck && npm test && npm run build`.
- Хөтөч (админ эрхтэй): `/admin?view=feedback` дээр мессежүүд шинэ нь эхэндээ, илгээгч, хуудас, цагтай;
  табын тоо мессежийн тоотой таарна; админ бус хэрэглэгчид 404.
