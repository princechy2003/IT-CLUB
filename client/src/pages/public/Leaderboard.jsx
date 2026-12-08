import { useEffect, useState } from 'react';
import { Crown, Medal, RefreshCw, Trophy } from 'lucide-react';
import { Section } from '../../components/layout/Section';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/Feedback';
import hackApi from '../../services/hackApi';
import { apiError } from '../../services/api';
import { formatScore, formatDateTime } from '../../utils/formatters';
import cn from '../../utils/cn';

const podiumStyles = [
  { ring: 'ring-amber-400/40', text: 'text-amber-300', bg: 'from-amber-400/20', icon: Crown, label: 'Champion' },
  { ring: 'ring-slate-300/30', text: 'text-slate-200', bg: 'from-slate-300/15', icon: Medal, label: 'Runner up' },
  { ring: 'ring-orange-400/30', text: 'text-orange-300', bg: 'from-orange-400/15', icon: Trophy, label: 'Second runner up' },
];

export default function Leaderboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await hackApi.leaderboard();
      setData(res.data);
    } catch (err) {
      setError(apiError(err, 'Could not load the leaderboard'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <PageLoader label="Loading scores…" />;

  const entries = data?.entries || [];
  const top = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <Section>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="eyebrow">
            <Trophy size={12} /> Live results
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {data?.hackathon?.name || 'Hackfest'} leaderboard
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
            Average of all submitted judge scores, out of {formatScore(50)}. Only approved teams with a
            submitted project appear here.
          </p>
          {data?.hackathon?.end_at && (
            <p className="mt-2 text-xs text-slate-500">Event ends {formatDateTime(data.hackathon.end_at)}</p>
          )}
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={() => load(true)} loading={refreshing}>
          Refresh
        </Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => load()} />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="Scores aren't published yet"
          message="Judges are scoring projects. The leaderboard updates as soon as results are available."
          action={<Button to="/hackfest" variant="secondary" className="mt-2">Back to hackfest</Button>}
        />
      ) : (
        <>
          <div className="mb-10 grid gap-4 md:grid-cols-3">
            {top.map((entry, index) => {
              const style = podiumStyles[index];
              return (
                <div
                  key={entry.id}
                  className={cn(
                    'relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b to-ink-800/60 p-5 ring-1',
                    style.bg,
                    style.ring,
                    index === 0 && 'md:-mt-3 md:pb-7'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <Badge tone={index === 0 ? 'amber' : 'slate'}>#{index + 1} · {style.label}</Badge>
                    <style.icon size={20} className={style.text} />
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-white">{entry.team_name}</h2>
                  <p className="mt-1 line-clamp-1 text-sm text-slate-400">{entry.project_name}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Average score</p>
                      <p className={cn('font-display text-3xl font-bold', style.text)}>{formatScore(entry.average_score)}</p>
                    </div>
                    <p className="text-[11px] text-slate-500">{entry.track}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="panel overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th className="w-16">Rank</th>
                    <th>Team</th>
                    <th>Project</th>
                    <th className="hidden sm:table-cell">Track</th>
                    <th className="text-right">Score</th>
                    <th className="hidden text-right sm:table-cell">Judges</th>
                  </tr>
                </thead>
                <tbody>
                  {rest.map((entry) => (
                    <tr key={entry.id}>
                      <td className="font-mono text-slate-500">#{entry.rank}</td>
                      <td className="font-medium text-slate-200">{entry.team_name}</td>
                      <td className="text-slate-400">{entry.project_name}</td>
                      <td className="hidden text-slate-500 sm:table-cell">{entry.track}</td>
                      <td className="text-right font-semibold text-brand-200">{formatScore(entry.average_score)}</td>
                      <td className="hidden text-right text-slate-500 sm:table-cell">{entry.judge_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-600">
            Scores are final once the judging window closes. Ties are broken by submission time.
          </p>
        </>
      )}
    </Section>
  );
}
