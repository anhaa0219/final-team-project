import type { PaymentStatus, UserStatus } from './summary';

export type BadgeTone = 'brand' | 'gift' | 'muted' | 'bad' | 'info';

export const USER_STATUS: Record<UserStatus, { label: string; tone: BadgeTone }> = {
  admin: { label: 'Админ', tone: 'info' },
  paid: { label: 'Төлсөн', tone: 'brand' },
  gift: { label: 'Бэлэг', tone: 'gift' },
  refunded: { label: 'Буцаасан', tone: 'bad' },
  expired: { label: 'Хугацаа дууссан', tone: 'muted' },
  free: { label: 'Үнэгүй', tone: 'muted' },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Хүлээгдэж буй', tone: 'info' },
  paid: { label: 'Төлсөн', tone: 'brand' },
  failed: { label: 'Амжилтгүй', tone: 'bad' },
  canceled: { label: 'Цуцалсан', tone: 'muted' },
  refunded: { label: 'Буцаасан', tone: 'bad' },
};
