# Android утсанд эхний товшилтоор бүтэн дэлгэц (төлөвлөгөө)

Дизайн: `docs/design/auto-fullscreen.md`. Нэг commit → `origin/Ankh`. Тест scratch-д.

1. `src/lib/autoFullscreen.ts` (цэвэр): `shouldAutoFullscreen(screen: ScreenState): boolean`,
   `PHONE_MAX_SHORT_SIDE = 600`, `TYPING_TARGETS` (input, textarea, select, contenteditable),
   `EXITED_KEY`. Scratch тест: утас/таблет/компьютер/iPhone/аль хэдийн бүтэн/гарсан.
2. `src/components/AutoFullscreen.tsx` (client, `null` буцаана): `window` `click` (bubble) →
   бичих талбар биш, `shouldAutoFullscreen` → `requestFullscreen({ navigationUI: 'hide' })`;
   `fullscreenchange` гарах үед `EXITED_KEY`-г `sessionStorage`-д.
3. `src/app/layout.tsx`: `<AutoFullscreen />`.

Шалгах: scratch тест; lint + typecheck + build; хөтчид утас мэт болгож (matchMedia, screen орлуулж)
жинхэнэ товшилтоор `requestFullscreen` дуудагдах эсэх, бичих талбар/гарсны дараа дуудагдахгүй эсэх.
