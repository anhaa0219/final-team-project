# Админ самбар: статистик, навигаци, "+1 сар" — төлөвлөгөө

**Spec:** `docs/design/admin-stats.md` · Нэг commit, `Ankh` салбар (эзэмшигчийн сонголт).

## Ажлууд

1. **Бэлгийн id** — `src/lib/gift.ts`: `giftId(adminId, now)`, `isGift(id)`, `giftGranter(id)`.
2. **Бэлэг өгөх/цуцлах** — `src/lib/payments.ts`: `grantGiftMonth(userId, adminId)`,
   `cancelGift(id)`; хоёулаа хэрэглэгчийн түгжээ (`lockUser`) дотор гинжийг дахин тооцно.
3. **Серверийн үйлдэл** — `src/app/admin/_lib/giftActions.ts` (`'use server'`): админ эсэхийг Clerk-ээс
   шалгана, `zod`-оор id шалгана, Clerk-д хэрэглэгч байгаа эсэх, `try/catch`, энгийн алдааны текст.
   `isAdmin` нь `src/app/admin/_lib/isAdmin.ts`-д нэг газар (recheck-тэй хуваана).
4. **Төлөв** — `summary.ts`: `UserStatus`-д `'gift'`; одоо хүчинтэй сар нь бэлэг бол "Бэлэг". Орлого
   бэлгийг тоолохгүй (0₮). `PaymentView`-д `giftBy` (өгсөн админы нэр).
5. **Өгөгдөл** — `loadAdminData.ts`: түвшин давалтыг өдрөөр (SQL, Улаанбаатарын цаг) ба бүлгээр
   (давхардалгүй хэрэглэгч) нэгтгэж уншина.
6. **Статистик тооцоо** — `src/app/admin/_lib/stats/*.ts`: цэвэр функцүүд (өдрийн хайрцаг, идэвх, төлбөр,
   сургалт, санал хүсэлт).
7. **Диаграмууд** — `src/app/admin/_components/charts/`: `StatTile`, `ChartCard`, `ColumnChart`,
   `LineChart`, `BarList`, `SegmentedBar`, `DataTable`.
8. **Хэсгүүд** — `_features/StatsView.tsx` + бүлэг бүр тусдаа компонент; `UsersView`, `PaymentsView`.
9. **Навигаци** — `_components/AdminNav.tsx` (зүүн цэс / утсанд дээд таб), `AdminFeature` шинэ бүтэц.
10. **Бэлгийн товч** — `_components/GiftButton.tsx`, `CancelGiftButton.tsx`, `ConfirmDialog.tsx`
    (`<dialog>`, браузерын `confirm()` биш).
11. **Тест файлууд** — репо дахь бүх `*.test.ts`-г устгана (эзэмшигчийн хүсэлт).

## Шалгах

- `npm run lint && npm run typecheck && npm run build`.
- Хөтөч (админ): `/admin` статистикаар нээгдэнэ, 7/30/90 солигдоно, tooltip гарна, утасны өргөнд
  навигаци дээр гарна; "+1 сар" → цонх → Цуцлах бол юу ч өөрчлөгдөхгүй, OK бол дуусах огноо +30 хоног,
  төлбөрт "Бэлэг" мөр; "Бэлэг цуцлах" → огноо буцна. Админ бус хүнд `/admin` 404.
