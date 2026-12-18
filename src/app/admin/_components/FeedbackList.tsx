import { CARD } from '../_lib/card';
import type { FeedbackView } from '../_lib/feedbackViews';
import { formatDateTime } from '../_lib/format';

/** Every feedback message, newest first: what was written, by whom, from which page and when. */
export function FeedbackList({ items }: { items: FeedbackView[] }) {
  if (items.length === 0) {
    return <p className={`${CARD} px-5 py-6 text-sm text-white/60`}>Санал хүсэлт алга.</p>;
  }
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className={`${CARD} px-5 py-4`}>
          <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-white">
            {item.message}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-2 text-xs text-white/50">
            <span className="font-semibold text-white/75">{item.sender}</span>
            {item.email && <span>· {item.email}</span>}
            <span>
              · <code className="text-brand/80">{item.pagePath}</code>
            </span>
            <span className="tabular-nums">· {formatDateTime(item.createdAt)}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
