// Бүлэг 25 — Зогсоолд тавих: эхлээд цэвэр дасгал, дараа нь амьдрал дээр тааралддаг зогсоолууд.
// Тестийн сэдэв биш, дадлагын бүлэг.
import type { SimLevel } from '../types';
import { BASIC_LEVELS } from './basics';
import { SHOP_LEVELS } from './shops';
import { STREET_LEVELS } from './streets';

export { PARKING_CHAPTER } from './base';

export const PARKING_LEVELS: SimLevel[] = [...BASIC_LEVELS, ...SHOP_LEVELS, ...STREET_LEVELS];
