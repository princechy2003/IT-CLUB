import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Gavel,
  Inbox,
  LayoutDashboard,
  Trophy,
  Users,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { ErrorState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import teamApi from '../../services/teamApi';
import { apiError } from '../../services/api';
import { formatDate, formatDateTime, formatScore } from '../../utils/formatters';
import cn from '../../utils/cn';

const statCards = [
  { key: 'teams', label: 'Teams registered', icon: Users, tone: 'text-brand-300' },
  { key: 'submissions', label: 'Projects submitted', icon: FolderKanban, tone: 'text-accent-400' },
  { key: 'judges', label: 'Judges', icon: Gavel, tone: 'text-amber-300' },
  { key: 'contactsNew', label: 'New messages', icon: Inbox, tone: 'text-lime-300' },
];

export default function AdminDashboard() {
  const toast = useToast();
  const [state, setState] = useState({ data: null, loading: true, error: null });

  const load = async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await adminApi.stats();
      setState({ data: res.data, loading: false, error: null });
    } catch (error) {
      setState({ data: null, loading: false, error: apiError(error) });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (team) => {
    try {
      await teamApi.setStatus(team.id, { status: 'approved' });
      toast.success(`${team.name} approved`);
      load();
    } catch (error) {
      toast.error(apiError(error, 'Could not approve the team'));
    }
  };

  if (state.loading) return <PageLoader label="Loading statistics…" />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  const { data } = state;
  const statuses = [
    { key: 'pending', label: 'Pending', color: 'bg-amber-400' },
    { key: 'approved', label: 'Approved', color: 'bg-lime-400' },
    { key: 'rejected', label: 'Rejected', color: 'bg-red-400' },
    { key: 'disqualified', label: 'Disqualified', color: 'bg-slate-500' },
  ];
  const totalTeams = Math.max(data.teams, 1);

  return (
    <div className="space-y-6">
      <div className="panel relative overflow-hidden p-6">
        <div className="absolute inset-0 grid-backdrop opacity-25" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Current edition</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              {data.hackathon?.name || 'No hackathon configured'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {data.hackathon
                ? `Starts ${formatDate(data.hackathon.start_at)} · Registration closes ${
                    data.hackathon.registration_deadline ? formatDate(data.hackathon.registration_deadline) : 'not set'
                  }`
                : 'Create your first hackathon to get started.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button to="/admin/hackathon" variant="secondary" size="sm">
              Manage hackathon
            </Button>
            <Button to="/admin/teams?status=pending" size="sm">
              Review pending ({data.pendingTeams})
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.key} className="panel p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{card.label}</p>
              <card.icon size={16} className={card.tone} />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-white">{data[card.key] ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="panel p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-white">Recent registrations</h3>
            <Link to="/admin/teams" className="text-[12px] font-medium text-brand-300 hover:text-brand-200">
              All teams
            </Link>
          </div>

          {data.recentTeams?.length ? (
            <div className="divide-y divide-white/[0.06]">
              {data.recentTeams.map((team) => (
                <div key={team.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium text-slate-200">{team.name}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {team.leader_name} · {team.track} · {team.member_count} members
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={{ pending: 'amber', approved: 'lime', rejected: 'red', disqualified: 'red' }[team.status]}>
                      {team.status}
                    </Badge>
                    {team.status === 'pending' && (
                      <Button size="sm" variant="secondary" icon={CheckCircle2} onClick={() => approve(team)}>
                        Approve
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">No teams registered yet.</p>
          )}
        </div>

        <div className="space-y-4">
          <div className="panel p-6">
            <h3 className="font-display text-base font-semibold text-white">Team status</h3>
            <div className="mt-4 space-y-3">
              {statuses.map((status) => {
                const count = data.statusBreakdown?.[status.key] || 0;
                return (
                  <div key={status.key}>
                    <div className="mb-1 flex items-center justify-between text-[12px]">
                      <span className="text-slate-400">{status.label}</span>
                      <span className="font-mono text-slate-300">{count}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={cn('h-full rounded-full', status.color)}
                        style={{ width: `${Math.round((count / totalTeams) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel p-6">
            <h3 className="font-display text-base font-semibold text-white">Judging</h3>
            <div className="mt-3 space-y-2 text-[13px]">
              <div className="flex items-center justify-between text-slate-400">
                <span>Submissions scored</span>
                <span className="font-mono text-slate-200">
                  {data.judgedSubmissions}/{data.submissions}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Average score</span>
                <span className="font-mono text-slate-200">{formatScore(data.averageScore)} / 50</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Registered users</span>
                <span className="font-mono text-slate-200">{data.users.total}</span>
              </div>
            </div>
            <Button to="/admin/submissions" variant="secondary" size="sm" className="mt-4 w-full" icon={ArrowUpRight}>
              Open submissions
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { to: '/admin/events', label: 'Publish an event', icon: LayoutDashboard },
          { to: '/admin/judges', label: 'Invite a judge', icon: Gavel },
          { to: '/admin/announcements', label: 'Post an announcement', icon: Trophy },
        ].map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="panel panel-hover flex items-center justify-between p-4 text-sm text-slate-300"
          >
            {action.label}
            <ArrowUpRight size={15} className="text-slate-500" />
          </Link>
        ))}
      </div>

      {data.hackathon?.start_at && (
        <p className="flex items-center gap-1.5 text-[11px] text-slate-600">
          <Clock size={12} /> Dashboard generated {formatDateTime(new Date())} · times shown in your local timezone
        </p>
      )}
    </div>
  );
}
