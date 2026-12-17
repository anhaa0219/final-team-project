import { describe, expect, it } from 'vitest';
import { feedbackViews, type FeedbackRow } from './feedbackViews';
import type { AdminUser } from './summary';

const bat: AdminUser = {
  id: 'user_bat',
  name: 'Бат',
  email: 'bat@mail.mn',
  createdAt: 0,
  lastActiveAt: null,
  isAdmin: false,
};

const message = (id: number, userId: string, at: string): FeedbackRow => ({
  id,
  userId,
  message: `message ${id}`,
  pagePath: '/menu',
  createdAt: new Date(at),
});

describe('feedbackViews', () => {
  it("names each message's sender from the Clerk user list", () => {
    const [view] = feedbackViews([message(1, 'user_bat', '2026-12-17T02:00:00Z')], [bat]);
    expect(view).toMatchObject({ id: 1, sender: 'Бат', email: 'bat@mail.mn', pagePath: '/menu' });
  });

  it('shows the user id when the sender is no longer in Clerk', () => {
    const [view] = feedbackViews([message(2, 'user_gone', '2026-12-17T02:00:00Z')], [bat]);
    expect(view).toMatchObject({ sender: 'user_gone', email: null });
  });

  it('puts the newest message first', () => {
    const views = feedbackViews(
      [
        message(1, 'user_bat', '2026-12-15T02:00:00Z'),
        message(3, 'user_bat', '2026-12-17T02:00:00Z'),
        message(2, 'user_bat', '2026-12-16T02:00:00Z'),
      ],
      [bat],
    );
    expect(views.map((view) => view.id)).toEqual([3, 2, 1]);
  });
});
