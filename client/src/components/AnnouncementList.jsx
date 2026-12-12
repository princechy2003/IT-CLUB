import { useState } from 'react';
import { ChevronDown, Megaphone, Pin } from 'lucide-react';
import Badge from './ui/Badge';
import { formatDateTime } from '../utils/formatters';
import { EmptyState } from './ui/Feedback';

const toneFor = { deadline: 'amber', hackathon: 'brand', result: 'lime', event: 'cyan', general: 'slate' };

// An announcement body can be long. In compact mode we cut it to two lines and
// give the reader a button that opens the full description.
function AnnouncementItem({ item, compact }) {
  const [open, setOpen] = useState(false);
  const long = typeof item.body === 'string' && item.body.length > 140;

  return (
    <article className="panel p-5 transition hover:border-white/15">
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
      <p
        className={`mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-400 ${
          compact && !open ? 'line-clamp-2' : ''
        }`}
      >
        {item.body}
      </p>
      {compact && long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-300 hover:text-brand-200"
          aria-expanded={open}
        >
          {open ? 'Show less' : 'Read more'}
          <ChevronDown size={14} className={open ? 'rotate-180 transition' : 'transition'} />
        </button>
      )}
    </article>
  );
}

export default function AnnouncementList({ announcements = [], compact = false }) {
  if (!announcements.length) {
    return <EmptyState title="No announcements yet" message="Follow KITC on social media to hear first." icon={Megaphone} />;
  }

  return (
    <div className="space-y-3">
      {announcements.map((item) => (
        <AnnouncementItem key={item.id} item={item} compact={compact} />
      ))}
    </div>
  );
}
