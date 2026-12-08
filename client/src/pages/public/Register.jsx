import { useEffect, useState } from 'react';
import { useMeta } from '../../hooks/useMeta';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, KeyRound, Lock, Users } from 'lucide-react';
import TeamForm from '../../components/hackathon/TeamForm';
import { Section } from '../../components/layout/Section';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import useHackathon from '../../hooks/useHackathon';
import useAuth from '../../hooks/useAuth';
import teamApi from '../../services/teamApi';
import { apiError, fieldErrors } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

export default function Register() {
  useMeta();
  const { hackathon, loading } = useHackathon();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [myTeam, setMyTeam] = useState(null);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [created, setCreated] = useState(null);
  const [inviteCode, setInviteCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setChecking(false);
      return;
    }
    let alive = true;
    teamApi
      .myTeam()
      .then((res) => alive && setMyTeam(res.data.team))
      .catch(() => null)
      .finally(() => alive && setChecking(false));
    return () => {
      alive = false;
    };
  }, [isAuthenticated]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await teamApi.create(values);
      setCreated(res.data.team);
      toast.success('Team registered! An admin will review it shortly.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      const fields = fieldErrors(error);
      const [field, message] = Object.entries(fields)[0] || [];
      setFormError({ field, message, messageFallback: apiError(error, 'Could not register your team') });
      toast.error(apiError(error, 'Could not register your team'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (event) => {
    event.preventDefault();
    setJoining(true);
    setJoinError('');
    try {
      const res = await teamApi.join({ invite_code: inviteCode.trim().toUpperCase() });
      toast.success('You joined the team!');
      navigate('/dashboard/my-team');
      return res;
    } catch (error) {
      setJoinError(apiError(error, 'Could not join that team'));
      return null;
    } finally {
      setJoining(false);
    }
  };

  if (loading || checking) return <PageLoader label="Checking registration status…" />;

  if (!hackathon) {
    return (
      <Section>
        <div className="panel mx-auto max-w-xl p-10 text-center">
          <Users className="mx-auto h-9 w-9 text-brand-300" />
          <h1 className="mt-4 font-display text-2xl font-bold text-white">Registration isn&apos;t open yet</h1>
          <p className="mt-2 text-sm text-slate-400">The next hackathon will be announced here and on our social channels.</p>
          <Button to="/events" className="mt-6">Browse events instead</Button>
        </div>
      </Section>
    );
  }

  const registrationClosed =
    !hackathon.registration_open ||
    (hackathon.registration_deadline && new Date(hackathon.registration_deadline) < new Date());

  return (
    <Section className="max-w-5xl">
      <div className="mb-8">
        <span className="eyebrow">
          <Users size={12} /> Team registration
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Register for {hackathon.name}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-400">
          {registrationClosed
            ? 'Registration for this edition has closed. Reach out to the organisers if you think this is a mistake.'
            : `Teams of ${hackathon.min_team_size}–${hackathon.max_team_size}. Registration closes ${
                hackathon.registration_deadline ? formatDateTime(hackathon.registration_deadline) : 'soon'
              }.`}
        </p>
      </div>

      {created ? (
        <div className="panel p-7 text-center sm:p-10">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-lime-400/10 text-lime-300">
            <CheckCircle2 size={26} />
          </span>
          <h2 className="mt-4 font-display text-2xl font-bold text-white">Team registered</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
            <strong className="text-slate-200">{created.name}</strong> is in for the{' '}
            <span className="text-brand-200">{created.track}</span> track. Your team is{' '}
            <Badge tone="amber">pending review</Badge> — an admin will approve it shortly. You can submit your
            project once approved.
          </p>

          <div className="mx-auto mt-6 max-w-sm rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Invite code</p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-[0.2em] text-brand-200">{created.invite_code}</p>
            <p className="mt-1 text-[11px] text-slate-500">Share with teammates so they can join with their own accounts.</p>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button to="/dashboard/my-team">Manage my team</Button>
            <Button to="/hackfest" variant="secondary">
              Back to hackfest
            </Button>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <div className="panel mx-auto max-w-xl p-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
            <Lock size={20} />
          </span>
          <h2 className="mt-4 font-display text-xl font-semibold text-white">Sign in to register</h2>
          <p className="mt-2 text-sm text-slate-400">
            You need a KITC account so we can link your team, submission and scores. It takes 30 seconds.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button to="/signup" state={{ from: '/register' }}>
              Create an account
            </Button>
            <Button to="/login" state={{ from: '/register' }} variant="secondary">
              Sign in
            </Button>
          </div>
        </div>
      ) : myTeam ? (
        <div className="panel p-8 text-center">
          <h2 className="font-display text-xl font-semibold text-white">You are already registered</h2>
          <p className="mt-2 text-sm text-slate-400">
            You are part of <strong className="text-slate-200">{myTeam.name}</strong> for this hackathon.
            Head to your dashboard to manage the roster or submit your project.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button to="/dashboard/my-team">Open my team</Button>
            <Button to="/dashboard" variant="secondary">
              Dashboard
            </Button>
          </div>
        </div>
      ) : registrationClosed ? (
        <div className="panel p-8">
          <h2 className="font-display text-xl font-semibold text-white">Registration is closed</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            The deadline for this edition has passed. You can still follow the{' '}
            <Link to="/leaderboard" className="text-brand-300 underline underline-offset-4">
              live leaderboard
            </Link>
            , or join the mailing list for the next edition by messaging the club.
          </p>
          <Button to="/contact" variant="secondary" className="mt-5">
            Contact the organisers
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.55fr_0.75fr]">
          <div className="panel p-6 sm:p-7">
            <TeamForm
              hackathon={hackathon}
              submitting={submitting}
              onSubmit={handleSubmit}
              error={formError}
            />
          </div>

          <aside className="space-y-4">
            <div className="panel p-5">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400">
                How registration works
              </h3>
              <ol className="mt-3 space-y-3 text-[13px] leading-relaxed text-slate-400">
                {[
                  ['Create your free KITC account', 'It takes 30 seconds and links your team, project and scores.'],
                  ['Name the team and pick a track', 'You are the team leader once you register it.'],
                  ['Share the invite code', 'Teammates join with their own accounts so everyone can submit.'],
                  [
                    'Wait for approval, then ship',
                    'An admin reviews the roster; after that you can submit your project.',
                  ],
                ].map(([step, detail], index) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/12 font-mono text-[10px] font-semibold text-brand-300">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block font-medium text-slate-200">{step}</span>
                      <span className="block text-[12px] text-slate-500">{detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="panel p-5">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400">Good to know</h3>
              <ul className="mt-3 space-y-2.5 text-[13px] leading-relaxed text-slate-400">
                <li>Every member must be enrolled in a college or +2 programme.</li>
                <li>Your team is reviewed by an admin before you can submit a project.</li>
                <li>Track changes are allowed until the registration deadline.</li>
                <li>
                  {hackathon.registration_fee > 0
                    ? `Entry fee is NPR ${hackathon.registration_fee} per team, paid at the desk.`
                    : 'Registration is free for Kasturi College students.'}
                </li>
              </ul>
            </div>

            <div className="panel p-5">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white">
                <KeyRound size={15} className="text-brand-300" /> Have an invite code?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                A teammate already registered the team? Join it with their code instead of creating a new one.
              </p>
              <form onSubmit={handleJoin} className="mt-3 space-y-2">
                <Input
                  placeholder="e.g. KITC1001"
                  value={inviteCode}
                  onChange={(event) => setInviteCode(event.target.value)}
                  aria-label="Team invite code"
                  maxLength={8}
                />
                {joinError && <p className="text-xs text-red-400">{joinError}</p>}
                <Button type="submit" variant="secondary" className="w-full" loading={joining} disabled={inviteCode.trim().length < 4}>
                  Join team
                </Button>
              </form>
            </div>

            <div className="panel border-white/[0.07] bg-white/[0.02] p-5">
              <p className="text-xs leading-relaxed text-slate-500">
                Registering as <span className="font-medium text-slate-300">{user.name}</span> ({user.email}).
              </p>
            </div>
          </aside>
        </div>
      )}
    </Section>
  );
}
