import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, CheckCircle2, Clock, FileText, Plus, Upload, Users, Eye, EyeOff } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { submissionApi } from '../../services/teamApi';
import { apiError } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import cn from '../../utils/cn';
import useAuth from '../../hooks/useAuth';
import authApi from '../../services/authApi';

const statusTone = { pending: 'amber', approved: 'lime', rejected: 'red', disqualified: 'red' };

export default function ParticipantDashboard() {
  const { user } = useAuth();
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [optIn, setOptIn] = useState(user?.opt_in_directory ?? false);
  const [savingOptIn, setSavingOptIn] = useState(false);

  const handleOptInToggle = async () => {
    setSavingOptIn(true);
    try {
      await authApi.updateProfile({ opt_in_directory: !optIn });
      setOptIn((prev) => !prev);
    } catch {
      // ignore
    } finally {
      setSavingOptIn(false);
    }
  };

  useEffect(() => {
    let alive = true;
    submissionApi
      .summary()
      .then((res) => alive && setState({ data: res.data, loading: false, error: null }))
      .catch((error) => alive && setState({ data: null, loading: false, error: apiError(error) }));
    return () => {
      alive = false;
    };
  }, []);

  if (state.loading) return <PageLoader label="Loading your dashboard…" />;

  // The API answers { success, data: { hackathon, team, submission } }.
  const summary = state.data?.data ?? state.data;
  const { hackathon, team, submission } = summary || {};

  return (
    <div className="space-y-6">
      <div className="panel relative overflow-hidden p-6">
        <div className="absolute inset-0 grid-backdrop opacity-25" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Welcome back</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">{user.name}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {hackathon ? `You are in the loop for ${hackathon.name}.` : 'No hackathon is currently active.'}
            </p>
          </div>
          {hackathon && (
            <Button to={team ? '/dashboard/submit' : '/register'} variant="secondary">
              {team ? 'Submit project' : 'Register a team'} <ArrowRight size={15} />
            </Button>
          )}
        </div>
              </div>

      {state.error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{state.error}</div>
      )}

      <div className="panel p-5 mt-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-400">Member directory visibility</p>
          <p className="text-xs text-slate-500">
            {optIn ? 'Your name shows in the public directory' : 'Your name is hidden from the public directory'}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            disabled={savingOptIn}
            onClick={handleOptInToggle}
            className={cn(
              'flex-1 rounded-lg border-2',
              optIn
                ? 'border-lime-400 bg-lime-400/5 text-lime-300'
                : 'border-slate-500 bg-slate-500/10 text-slate-400',
              savingOptIn && 'opacity-50 cursor-not-allowed'
            )}
          >
            {savingOptIn ? (
              <><Clock size={14} className="mt-0.5" /> Saving…</>
            ) : optIn ? (
              <><Eye size={14} className="mt-0.5" /> Visible in directory — click to hide</>
            ) : (
              <><EyeOff size={14} className="mt-0.5" /> Hidden — click to show me</>
            )}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Team</p>
            <Users size={15} className="text-brand-400" />
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-white">{team?.name || 'Not registered'}</p>
          {team ? (
            <div className="mt-2 flex items-center gap-2">
              <Badge tone={statusTone[team.status] || 'slate'}>{team.status}</Badge>
              <span className="text-[11px] text-slate-500">{team.members.length} members</span>
            </div>
          ) : (
            <Button to="/register" size="sm" variant="ghost" className="mt-2 px-0" icon={Plus}>
              Register now
            </Button>
          )}
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Submission</p>
            <FileText size={15} className="text-accent-400" />
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-white">{submission?.project_name || 'Not submitted'}</p>
          <p className="mt-2 text-[11px] text-slate-500">
            {submission ? `Updated ${formatDateTime(submission.updated_at)}` : 'Submit before the deadline'}
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Next deadline</p>
            <CalendarClock size={15} className="text-amber-300" />
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-white">
            {hackathon?.submission_deadline ? formatDateTime(hackathon.submission_deadline) : 'TBA'}
          </p>
          <p className="mt-2 text-[11px] text-slate-500">Project submission deadline</p>
        </div>
      </div>

      {!team ? (
        <EmptyState
          icon={Users}
          title="You haven't joined a team yet"
          message={
            hackathon
              ? `Registration for ${hackathon.name} is open. Form a team or join one with an invite code.`
              : 'There is no active hackathon right now — check the events page for what is coming up.'
          }
          action={
            <Button to={hackathon ? '/register' : '/events'} className="mt-2">
              {hackathon ? 'Register a team' : 'Browse events'}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="panel p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">Your team</h3>
              <Link to="/dashboard/my-team" className="text-[13px] font-medium text-brand-300 hover:text-brand-200">
                Manage
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {team.members.map((member) => (
                <div key={member.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500/15 text-[11px] font-semibold text-brand-200">
                    {member.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-slate-200">
                      {member.name} {member.is_leader ? <span className="text-[10px] text-amber-300">· Leader</span> : null}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">{member.email}</p>
                  </div>
                </div>
              ))}
            </div>
            {team.status === 'pending' && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-400/25 bg-amber-400/5 px-3.5 py-2.5 text-[12px] text-amber-200">
                <Clock size={14} className="mt-0.5 shrink-0" />
                Your team is waiting for admin approval. You can submit your project once approved.
              </div>
            )}
            {team.status === 'approved' && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-lime-400/25 bg-lime-400/5 px-3.5 py-2.5 text-[12px] text-lime-200">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                Team approved — you're cleared to submit and compete.
              </div>
            )}
          </div>

          <div className="panel p-6">
            <h3 className="font-display text-base font-semibold text-white">Next steps</h3>
            <div className="mt-4 space-y-3">
              {[
                {
                  done: Boolean(team),
                  title: 'Form your team',
                  body: 'Invite teammates with your invite code.',
                  to: '/dashboard/my-team',
                },
                {
                  done: team?.status === 'approved',
                  title: 'Get approved',
                  body: 'An admin reviews every roster before the event.',
                },
                {
                  done: Boolean(submission),
                  title: 'Submit your project',
                  body: 'Repo, demo video and a short pitch.',
                  to: '/dashboard/submit',
                },
              ].map((step) => (
                <div key={step.title} className="flex gap-3">
                  <span
                    className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                      step.done ? 'bg-lime-400/15 text-lime-300' : 'bg-white/[0.06] text-slate-500'
                    }`}
                  >
                    {step.done ? <CheckCircle2 size={13} /> : '·'}
                  </span>
                  <div>
                    <p className="text-[13px] font-medium text-slate-200">{step.title}</p>
                    <p className="text-[11px] leading-relaxed text-slate-500">{step.body}</p>
                    {!step.done && step.to && (
                      <Link to={step.to} className="mt-0.5 inline-block text-[11px] text-brand-300 hover:text-brand-200">
                        Continue →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Button to="/dashboard/submit" variant="secondary" size="sm" icon={Upload} className="mt-5 w-full">
              Open submission
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
