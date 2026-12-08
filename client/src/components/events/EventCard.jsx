import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin, Users } from 'lucide-react';
import Badge from '../ui/Badge';
import { formatDate, formatTime } from '../../utils/formatters';
import cn from '../../utils/cn';

const categoryTone = {
  workshop: 'cyan',
  hackathon: 'brand',
  seminar: 'amber',
  competition: 'lime',
  meetup: 'slate',
  bootcamp: 'brand',
  other: 'slate',
};

export default function EventCard({ event, featured = false }) {
  const date = new Date(event.start_at);
  const isPast = event.end_at ? new Date(event.end_at) < new Date() : date < new Date();

  return (
    <article
      className={cn(
        'panel panel-hover group flex flex-col overflow-hidden p-0',
        featured && 'sm:col-span-2 sm:flex-row'
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden bg-gradient-to-br from-brand-500/20 via-ink-700 to-accent-500/10',
          featured ? 'sm:w-[42%]' : ''
        )}
      >
        {event.cover_url ? (
          <img
            src={event.cover_url}
            alt={event.title}
            className={cn('h-full w-full object-cover transition duration-500 group-hover:scale-105', featured ? 'min-h-[220px]' : 'h-44')}
            loading="lazy"
          />
        ) : (
          <div className={cn('relative grid place-items-center', featured ? 'min-h-[220px]' : 'h-44')}>
            <div className="absolute inset-0 grid-backdrop opacity-70" />
            <span className="relative font-display text-5xl font-bold text-white/15">
              {String(date.getDate()).padStart(2, '0')}
            </span>
          </div>
        )}
        <div className="absolute left-3 top-3">
          <Badge tone={categoryTone[event.category] || 'slate'}>{event.category}</Badge>
        </div>
        {event.is_featured && (
          <div className="absolute right-3 top-3">
            <Badge tone="lime">Featured</Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-slate-500">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} /> {formatDate(date)} · {formatTime(date)}
          </span>
          {isPast && <span className="text-slate-600">Completed</span>}
        </div>

        <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-white">
          <Link to={`/events/${event.slug}`} className="transition hover:text-brand-200">
            {event.title}
          </Link>
        </h3>

        {event.summary && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">{event.summary}</p>}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-brand-400" /> {event.venue || 'To be announced'}
            </span>
            {event.capacity ? (
              <span className="flex items-center gap-1.5">
                <Users size={13} className="text-brand-400" /> {event.capacity} seats
              </span>
            ) : null}
            <span className="capitalize">{event.mode}</span>
          </div>

          <Link
            to={`/events/${event.slug}`}
            className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-brand-300 transition group-hover:gap-2 group-hover:text-brand-200"
          >
            View details <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
