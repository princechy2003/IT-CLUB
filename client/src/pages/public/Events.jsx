import { useEffect, useMemo, useState } from 'react';
import { CalendarX2 } from 'lucide-react';
import EventCard from '../../components/events/EventCard';
import EventFilter from '../../components/events/EventFilter';
import { Section } from '../../components/layout/Section';
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/Feedback';
import eventApi from '../../services/eventApi';
import { apiError } from '../../services/api';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ search: '', category: '', mode: '' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    eventApi
      .list()
      .then((res) => alive && setEvents(res.data.events || []))
      .catch((err) => alive && setError(apiError(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return events.filter((event) => {
      if (filters.category && event.category !== filters.category) return false;
      if (filters.mode && event.mode !== filters.mode) return false;
      if (!query) return true;
      return (
        event.title.toLowerCase().includes(query) ||
        (event.summary || '').toLowerCase().includes(query) ||
        (event.venue || '').toLowerCase().includes(query) ||
        (event.tags || []).some((tag) => tag.toLowerCase().includes(query))
      );
    });
  }, [events, filters]);

  const upcoming = filtered.filter((event) => new Date(event.end_at || event.start_at) >= new Date());
  const past = filtered.filter((event) => new Date(event.end_at || event.start_at) < new Date());

  return (
    <Section>
      <div className="mb-8 max-w-2xl">
        <span className="eyebrow">Calendar</span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Events worth showing up for
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
          Workshops, bootcamps, competitions and community meetups at Kasturi College and around Itahari.
          Most sessions are free for students.
        </p>
      </div>

      <EventFilter filters={filters} onChange={setFilters} />

      {loading ? (
        <div role="status" aria-label="Loading the calendar">
          <CardGridSkeleton count={6} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No events match those filters"
          message="Try a different category, mode or search term."
        />
      ) : (
        <div className="space-y-12">
          <div>
            <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
              Upcoming · {upcoming.length}
            </h2>
            {upcoming.length ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-white/10 px-5 py-8 text-sm text-slate-500">
                Nothing scheduled yet — the next announcement is coming soon.
              </p>
            )}
          </div>

          {past.length > 0 && (
            <div>
              <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                Past events · {past.length}
              </h2>
              <div className="grid gap-5 opacity-75 md:grid-cols-2 lg:grid-cols-3">
                {past.slice(0, 6).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Section>
  );
}
