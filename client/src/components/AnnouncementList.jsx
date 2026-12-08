import { Megaphone, Pin } from 'lucide-react';
import Badge from './ui/Badge';
import { formatDateTime } from '../utils/formatters';
import { EmptyState } from './ui/Feedback';

const toneFor = { deadline: 'amber', hackathon: 'brand', result: 'lime', event: 'cyan', general: 'slate' };

export default function AnnouncementList({ announcements = [], compact = false }) {
  if (!announcements.length) {
    return <EmptyState title="No announcements yet" message="Follow KITC on social media to hear first." icon={Megaphone} />;
  }

  return (
    <div className="space-y-3">
      {announcements.map((item) => (
        <article
          key={item.id}
          className="panel p-5 transition hover:border-white/15"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={toneFor[item.category] || 'slate'}>{item.category}</Badge>
            {item.is_pinned && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                <Pin size={11} /> Pinned
              </span>
            )}
            <span className="ml-auto text-[11px] text-slate-500">{formatDateTime(item.published_at)}</span>
          </div>
          <h3 className="mt-2.5 font-display text-base font-semibold text-white">{item.title}</h3>
          <p className={`mt-1.5 text-sm leading-relaxed text-slate-400 ${compact ? 'line-clamp-2' : ''}`}>{item.body}</p>
        </article>
      ))}
    </div>
  );
}
