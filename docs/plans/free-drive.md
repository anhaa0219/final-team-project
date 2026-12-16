# Чөлөөт жолоодлого (төлөвлөгөө)

Дизайн: `docs/design/free-drive.md`. Доорх нь `src/app/simulation/[lesson]/` дотор, өөрөөр заагаагүй бол.

1. **Хот ба логик** (React-гүй): `_lib/free/city.ts` (хавтан, тойрох машин, од),
   `freeTraffic.ts` (тойргийг давтах, явган хүнийг буцаах), `playerPath.ts` (тоглогчийн маршрут),
   `freeRules.ts` (алдаа), `respawn.ts`, `freeStore.ts`, `freeCourse.ts`.
   Хуваалцсан өөрчлөлт: `Verdict.moveTo` (`course.ts`, `session.ts`); тэгш өнцөгт тохойд уулзварын
   тэмдэг тавихгүй (`map/autoSigns.ts`).
   Шалгах: репогоос гаднах түр тестээр 10 минут симуляц, машин түгжрэхгүй, алдаа бүр нэг удаа.
2. **Дэлгэц**: `_components/free/` (`FreeDriveSession`, `FreeBriefing`, `FreeStars`, `FreeMinimap`,
   `FreeNotice`, `FreeResult`), `LessonFeature` дотор `free`.
3. **Урилга**: `src/lib/freeDrive.ts`, `src/app/menu/_components/FreeDriveInvite.tsx`, цэсний товч.

Алхам бүрд: `npm run lint && npm run typecheck && npm run build`. Дараа нь компьютер, утсан дээр гараар.
