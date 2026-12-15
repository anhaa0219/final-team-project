# Санамсаргүй 20 тест (төлөвлөгөө)

Дизайн: `docs/design/random-test.md`. Нэг PR (`feat/random-test`), ~150 мөр. Схем хөндөхгүй.

| #   | Ажил                                                                               | Файл                                                                |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1   | `pickRandom(items, count, random)` — давхардалгүй санамсаргүй сонголт + vitest     | `src/app/tests/play/_lib/pickRandom.ts`, `pickRandom.test.ts`       |
| 2   | `?topic=random` горим: 20 асуулт сонгох, гарчиг, буцах холбоос                     | `src/app/tests/play/_lib/resolveTest.ts`, `_features/TopicTest.tsx` |
| 3   | `PictureTest`-д `isRandom` → «Шинэ тест» (`router.refresh()`), `key`-д асуултын id | `_features/PictureTest.tsx`, `TopicTest.tsx`                        |
| 4   | Үр дүнгийн карт: буруу асуултын текст + зөв хариулт, «Шинэ тест ↻» товч            | `_components/ResultCard.tsx`                                        |
| 5   | `/tests` хуудсанд «Санамсаргүй 20 тест» товч                                       | `src/app/tests/_features/TopicList.tsx`                             |

## Шалгах

- `npm run lint && npm run typecheck && npm test && npm run build`.
- Хөтөч: `/tests` → «Санамсаргүй 20 тест» → `1/20` … `20/20`; давхардал байхгүй; хэдэн асуулт буруу
  хариулаад дуусгахад буруу асуултын текст + зөв хариулт харагдана; «Шинэ тест» өөр 20 асуулт
  өгнө; утасны өргөнөөр (375 px) харагдац эвдрэхгүй.
