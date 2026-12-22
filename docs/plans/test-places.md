# Тестийн зураг дахь газрууд ба тэмдэг (төлөвлөгөө)

Дизайн: `docs/design/test-places.md`. Код нь `src/lib/scene/`, өгөгдөл нь `src/lib/questions/`.

1. **Тэмдэг, хариултын алдаа** (зөвхөн өгөгдөл + эгнээн дээрх тэмдэг)
   - `signs.ts`: `over` (эгнээн дээр өлгөх); `public/signs/`: тоогүй «Шатахуун», «Ачааны машин» зураг.
   - `bank/topic*.json`: буруу тэмдэг, байрлал, чиглэл, камер, дутуу үсэг, буруу хариулт.
   - `sceneRules.test.ts`.
2. **Газрууд**
   - `world.ts`-ийг давхаргад хуваах; `places/`: `roundabout`, `bridge`, `overpass`, `tunnel`, `railway`,
     `openRoad` (тууш зам, хотын гадна); `places/showPlace.ts`.
   - `roadside/`: станц, буудал, сургууль, дэлгүүр, хашаа, хашлага. Байгаа асуултуудад нэмэх.
3. **Зураггүй асуултуудад зураг** — гүүр, хонгил, гарам, тойрог, тууш зам.
4. **«Хаашаа явах вэ?»** — `src/lib/questions/directions/` (өгөгдөл, тест), `/tests/play?topic=directions`,
   `/tests` дээрх `DirectionsCard`.

Алхам бүрд: `npm run lint && npm run typecheck && npm test && npm run build`, дараа нь Chrome дээр нүдээр.
