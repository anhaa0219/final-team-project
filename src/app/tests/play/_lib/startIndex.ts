import { z } from 'zod';

// URL-ийн ?q=12 (1-ээс эхэлсэн дугаар) → 11. Буруу эсвэл хязгаараас гарвал эхний асуулт
export function startIndex(raw: string | string[] | undefined, total: number) {
  const parsed = z.coerce.number().int().min(1).max(total).safeParse(raw);
  return parsed.success ? parsed.data - 1 : 0;
}
