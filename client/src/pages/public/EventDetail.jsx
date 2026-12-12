import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Clock, MapPin, Tag, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import EventCard from '../../components/events/EventCard';
import EventRegistrationForm from '../../components/events/EventRegistrationForm';
import { Section } from '../../components/layout/Section';
import { ErrorState, PageLoader } from '../../components/ui/Feedback';
import eventApi from '../../services/eventApi';
import { apiError } from '../../services/api';
import { formatDate, formatDateTime, formatTime } from '../../utils/formatters';
import { DEMO_IMAGES, demoImage } from '../../utils/demoImages';

export default function EventDetail() {
  const { slug } = useParams();
  const [state, setState] = useState({ event: null, related: [], loading: true, error: null });

  useEffect(() => {
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    eventApi
      .detail(slug)
      .then((res) => alive && setState({ event: res.data.event, related: res.data.related || [], loading: false, error: null }))
      .catch((err) => alive && setState({ event: null, related: [], loading: false, error: apiError(err, 'Event not found') }));
    return () => {
      alive = false;
    };
  }, [slug]);

  if (state.loading) return <PageLoader label="Loading event…" />;
  if (state.error) {
    return (
      <Section>
        <ErrorState message={state.error} />
        <div className="mt-6 text-center">
          <Button to="/events" variant="secondary" icon={ArrowLeft}>
            Back to events
          </Button>
        </div>
      </Section>
    );
  }

  const { event, related } = state;
  const isPast = new Date(event.end_at || event.start_at) < new Date();

  return (
    <>
      <div className="relative overflow-hidden border-b border-white/[0.07]">
        <div className="absolute inset-0 grid-backdrop opacity-40" aria-hidden="true" />
        <div className="container-page relative py-12 sm:py-16">
          <Link to="/events" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-brand-200">
            <ArrowLeft size={15} /> All events
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge tone="brand">{event.category}</Badge>
            <Badge tone="slate">{event.mode}</Badge>
            {isPast ? <Badge tone="slate">Completed</Badge> : <Badge tone="lime" dot>Upcoming</Badge>}
          </div>

          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
            {event.title}
          </h1>
          {event.summary && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-400">{event.summary}</p>}
        </div>
      </div>

      <Section className="grid gap-10 lg:grid-cols-[1.6fr_0.9fr]">
        <div>
          <img
            src={event.cover_url || demoImage(DEMO_IMAGES.events, event.id)}
            alt={event.title}
            className="mb-8 max-h-80 w-full rounded-2xl border border-white/10 object-cover"
          />
          <div className="prose-kitc max-w-none whitespace-pre-line">{event.description || 'Details will be published soon.'}</div>

          {event.tags?.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <Tag size={14} className="text-slate-500" />
              {event.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-slate-400">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="panel p-6">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400">Event details</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex gap-3">
                <CalendarDays size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-slate-500">Date</dt>
                  <dd className="text-slate-200">{formatDate(event.start_at, { weekday: 'long' })}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-slate-500">Time</dt>
                  <dd className="text-slate-200">
                    {formatTime(event.start_at)}
                    {event.end_at ? ` – ${formatTime(event.end_at)}` : ''}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-slate-500">Venue</dt>
                  <dd className="text-slate-200">{event.venue || 'To be announced'}</dd>
                </div>
              </div>
              {event.capacity ? (
                <div className="flex gap-3">
                  <Users size={16} className="mt-0.5 shrink-0 text-brand-400" />
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-slate-500">Capacity</dt>
                    <dd className="text-slate-200">
                    {event.capacity} participants
                    {event.seats_left !== null && event.seats_left !== undefined
                      ? ` · ${event.seats_left} seats left`
                      : ''}
                  </dd>
                  </div>
                </div>
              ) : null}
            </dl>

            {isPast ? (
              <Button to="/contact" variant="secondary" className="mt-6 w-full">
                Ask about this event
              </Button>
            ) : (
              <EventRegistrationForm event={event} />
            )}
            {!isPast && event.registration_url && (
              <a
                href={event.registration_url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 block text-center text-[11px] text-slate-500 hover:text-brand-200"
              >
                Organisers also offer an external form
              </a>
            )}
            <p className="mt-3 text-center text-[11px] text-slate-500">
              Updated {formatDateTime(event.updated_at)}
            </p>
          </div>

          <div className="panel border-brand-500/20 bg-brand-500/[0.06] p-6">
            <h2 className="font-display text-sm font-semibold text-white">Bring a friend</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              KITC events are better with classmates. Share this session and register together.
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 px-0"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
              }}
            >
              Copy event link
            </Button>
          </div>
        </aside>
      </Section>

      {related.length > 0 && (
        <Section className="pt-0">
          <h2 className="mb-5 font-display text-xl font-semibold text-white">More like this</h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <EventCard key={item.id} event={item} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
