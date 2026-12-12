import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CalendarClock, Eye, FolderKanban, MousePointerClick, Users, RefreshCw } from 'lucide-react';
import Button from '../../components/ui/Button';
import { ErrorState, PageLoader } from '../../components/ui/Feedback';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { formatDate, formatNumber } from '../../utils/formatters';

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];

const METRICS = [
  { key: 'visits', label: 'Visits', icon: Eye, bar: 'bg-brand-500', text: 'text-brand-300' },
  { key: 'signups', label: 'Signups', icon: Users, bar: 'bg-lime-400', text: 'text-lime-300' },
  { key: 'teams', label: 'Teams created', icon: FolderKanban, bar: 'bg-accent-400', text: 'text-accent-400' },
];

/** A tiny bar chart drawn with divs, so no chart library is needed. */
function BarChart({ metric, series, max }) {
  return (
    <div className="panel p-5">
      <div className="flex items-baseline justify-between">
        <div className="flex items-center gap-2">
          <metric.icon size={15} className={metric.text} />
          <h3 className="font-display text-sm font-semibold text-white">{metric.label}</h3>
        </div>
        <span className="font-mono text-[11px] text-slate-500">peak {max}</span>
      </div>
      <div className="mt-4 flex h-32 items-end gap-[3px]" role="img" aria-label={`${metric.label} per day`}>
        {series.map((point) => {
          const value = point[metric.key] || 0;
          const height = max ? Math.round((value / max) * 100) : 0;
          return (
            <div key={point.date} className="group relative flex-1" title={`${formatDate(point.date)}: ${value}`}>
              <div className="flex h-32 items-end">
                <div
                  className={`w-full rounded-sm ${metric.bar} ${value ? 'opacity-90' : 'opacity-20'} transition group-hover:opacity-100`}
                  style={{ height: `${Math.max(height, value ? 4 : 2)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-slate-600">
        <span>{formatDate(series[0]?.date)}</span>
        <span>{formatDate(series[series.length - 1]?.date)}</span>
      </div>
    </div>
  );
}

export default function AdminAnalytics() {
  const [days, setDays] = useState(30);
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = async (range = days) => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await adminApi.analytics({ days: range });
      setState({ data: res.data, loading: false, error: null });
    } catch (error) {
      setState({ data: null, loading: false, error: apiError(error) });
    }
  };

  useEffect(() => {
    load(days);
  }, [days]);

  const series = state.data?.series || [];
  const maxima = useMemo(
    () => Object.fromEntries(METRICS.map((m) => [m.key, Math.max(1, ...series.map((p) => p[m.key] || 0))])),
    [series]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-xl border border-white/10 bg-ink-900/70 p-1">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              onClick={() => setDays(range.days)}
              className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition ${
                days === range.days ? 'bg-brand-500/20 text-brand-200' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={() => load(days)}>
          Refresh
        </Button>
      </div>

      {state.loading ? (
        <PageLoader label="Loading analytics…" />
      ) : state.error ? (
        <ErrorState message={state.error} onRetry={() => load(days)} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {METRICS.map((metric) => (
              <div key={metric.key} className="panel p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {metric.label} · {days}d
                  </p>
                  <metric.icon size={16} className={metric.text} />
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-white">
                  {formatNumber(state.data.totals?.[metric.key] || 0)}
                </p>
              </div>
            ))}
          </div>

          <p className="flex items-center gap-1.5 text-[12px] text-slate-500">
            <CalendarDays size={13} /> Visits count public page views. Signups count new participant accounts. Teams count new team registrations.
          </p>

          <div className="grid gap-4 lg:grid-cols-3">
            {METRICS.map((metric) => (
              <BarChart key={metric.key} metric={metric} series={series} max={maxima[metric.key]} />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel p-5">
              <div className="flex items-center gap-2">
                <MousePointerClick size={15} className="text-brand-300" />
                <h3 className="font-display text-sm font-semibold text-white">Most visited pages</h3>
              </div>
              {(state.data.topPages || []).length ? (
                <ul className="mt-4 space-y-2">
                  {state.data.topPages.map((page) => {
                    const top = state.data.topPages[0]?.total || 1;
                    return (
                      <li key={page.path}>
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="truncate font-mono text-slate-300">{page.path}</span>
                          <span className="shrink-0 text-slate-500">{formatNumber(page.total)}</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-brand-500"
                            style={{ width: `${Math.round((page.total / top) * 100)}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-[12px] text-slate-500">No page views recorded yet.</p>
              )}
            </div>

            <div className="panel p-5">
              <div className="flex items-center gap-2">
                <CalendarClock size={15} className="text-accent-400" />
                <h3 className="font-display text-sm font-semibold text-white">Event interest</h3>
              </div>
              {(state.data.eventInterest || []).length ? (
                <ul className="mt-4 space-y-3">
                  {state.data.eventInterest.map((event) => {
                    const seats = event.capacity || Math.max(event.registrations, 1);
                    return (
                      <li key={event.id}>
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="truncate text-slate-300">{event.title}</span>
                          <span className="shrink-0 text-slate-500">
                            {event.registrations}
                            {event.capacity ? ` / ${event.capacity}` : ''}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-accent-400"
                            style={{
                              width: `${Math.min(100, Math.round((event.registrations / seats) * 100))}%`,
                            }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-[12px] text-slate-500">No upcoming events to compare yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
