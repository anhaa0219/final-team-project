# Амьдрал дээрх зогсоолууд (төлөвлөгөө)

Дизайн: `docs/design/real-parking.md`. Нэг PR (`feat/real-parking`).
`_lib`, `_components` нь `src/app/simulation/[lesson]/` дотор.

1. **Өгөгдөл** — `src/lib/simLevels/parking/`: `types.ts` (`ParkingTask`, `Solid`, `Passer`, `banned`),
   `lots.ts` + `places.ts` (хашаа, граж, битүү зогсоол), `basics.ts` (25.1–25.4), `shops.ts`, `streets.ts`.
2. **Шүүгч** — `_lib/parking/`: `parkingCheck.ts` (даалгавар биелсэн үү), `passers.ts` (өнгөрөх машин,
   хүн), `parkingCourse.ts` (хана мөргөх, зам тавих, хориотой зай, дараалсан даалгавар).
3. **Дүрслэл** — `_components/parking/`: `Solids`, `Passers`, `BannedBays`; `TargetBay`,
   `ParkingSketch`, `ParkingAssist`, `ParkingChecklist`, `topView.ts` шинэчлэх; `ChaseCamera` ханан
   дотор үлдэнэ.
4. **Зураг** — `public/levels/25.5–25.13.webp`.

Шалгах: үе бүрийг жинхэнэ машины физикээр давж болохыг программаар батлах; уналт бүрийг дуудах;
компьютер, утасны хэмжээнд нүдээр; `npm run lint && npm run typecheck && npm run build`.
