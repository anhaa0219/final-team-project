# Зогсоолд тавих (төлөвлөгөө)

Дизайн: `docs/design/parking.md`. Доорх нь `src/app/simulation/[lesson]/` дотор, өөрөөр заагаагүй бол.

1. **Өгөгдөл ба шүүгч** (React-гүй)
   - `src/lib/simLevels/parking/`: `types.ts` (`Bay`, `ParkingLot`), `lots.ts` (зайн эгнээ үүсгэгч),
     `index.ts` (25.1–25.4); `SimLevel.parking`; `src/lib/levels.ts`-д 25-р бүлэг.
   - `_lib/parking/parkingCheck.ts` (зураас дотор, шулуун, чиглэл), `parkingCourse.ts` (мөргөлт, талбай,
     хурд, хугацаа, тэнцэх).
   - Шалгах: нэгж тест + үе бүрийг жинхэнэ машины хөдөлгөөнөөр давж болохыг батлах.
2. **Талбайн дүрслэл**
   - `map/levelMap.ts`: талбайн асфальтыг нэмэх; `map/markings.ts`: орох хэсэгт захын зураасыг таслах.
   - `_components/parking/`: `ParkingArea`, `BayLines`, `TargetBay`, `ParkedCars`; `map/cityLots.ts`-д мод.
3. **Туслах дэлгэц**
   - `_lib/parking/topView.ts` (canvas), `_components/parking/ParkingAssist.tsx`, `ParkingSketch.tsx`.
   - `MobileDriveControls`: зогсоолд «Авто хурд» байхгүй. `LevelMap`: бүлгийг жагсаалтын дээд талд.

Алхам бүрд: `npm run lint && npm run typecheck && npm run build`. Дараа нь компьютер, утасны хэмжээнд гараар.
