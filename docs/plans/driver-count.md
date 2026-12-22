# Нийт бүртгүүлсэн жолоочийн тоо (төлөвлөгөө)

Дизайн: `docs/design/driver-count.md`. Нэг commit → `origin/Ankh`. Тест scratch-д (repo-д биш).

1. `src/lib/driverCount.ts` (server-only): `getDriverCount(): Promise<number | null>` — `'use cache'`;
   `createClerkClient({ secretKey })` (`clerkClient()` хүсэлтийн header уншдаг тул cache дотор
   болохгүй) → `users.getCount()`, `withTimeout`; амжилттай бол `cacheLife({ revalidate: 600 })`,
   алдаа бол `console.error`, `cacheLife('seconds')`, `null`.
2. `src/app/menu/_lib/groupDigits.ts`: `groupDigits(1248) → '1 248'`.
3. `src/app/menu/_components/DriverCountBadge.tsx` (цэвэр, `count` prop) ба
   `DriverCount.tsx` (async: тоог уншиж, `null` бол юу ч үзүүлэхгүй).
4. `MenuFeature`: цэсний мөрийн доор баруун буланд `<Suspense fallback={null}>`.

Шалгах: scratch тест (бүлэглэлт, тэмдгийн текст), lint + typecheck + build; хөтчөөр утас босоо ба
хэвтээ, компьютер.
