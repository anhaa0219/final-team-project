import type { AdminUser } from './summary';

/** One row of the `feedback` table. */
export type FeedbackRow = {
  id: number;
  userId: string;
  message: string;
  pagePath: string;
  createdAt: Date;
};

/** A message as the admin sees it: who sent it and from which page. */
export type FeedbackView = FeedbackRow & { sender: string; email: string | null };

/** Names each message's sender from the Clerk user list (the user id if they left), newest first. */
export function feedbackViews(rows: FeedbackRow[], users: AdminUser[]): FeedbackView[] {
  const byId = new Map(users.map((user) => [user.id, user]));
  return rows
    .map((row) => {
      const user = byId.get(row.userId);
      return { ...row, sender: user?.name ?? row.userId, email: user?.email ?? null };
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}
