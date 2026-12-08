import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, Crown, RefreshCw, Trash2, UserPlus, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import useAuth from '../../hooks/useAuth';
import teamApi from '../../services/teamApi';
import { apiError, fieldErrors } from '../../services/api';
import { memberSchema } from '../../utils/validators';
import { formatDateTime } from '../../utils/formatters';

export default function MyTeam() {
  const { user } = useAuth();
  const toast = useToast();
  const [state, setState] = useState({ team: null, hackathon: null, submission: null, loading: true });
  const [addOpen, setAddOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(memberSchema) });

  const load = async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await teamApi.myTeam();
      setState({ team: res.data.team, hackathon: res.data.hackathon, submission: res.data.submission, loading: false });
    } catch {
      setState((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const isLeader = state.team && Number(state.team.leader_id) === Number(user.id);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(state.team.invite_code);
      toast.success('Invite code copied');
    } catch {
      toast.error('Could not copy — select the code manually');
    }
  };

  const regenerate = async () => {
    setBusy(true);
    try {
      const res = await teamApi.regenerateInvite(state.team.id);
      setState((prev) => ({ ...prev, team: { ...prev.team, invite_code: res.data.team.invite_code } }));
      toast.success('New invite code generated');
    } catch (error) {
      toast.error(apiError(error, 'Could not regenerate the code'));
    } finally {
      setBusy(false);
    }
  };

  const removeMember = async (member) => {
    if (!window.confirm(`Remove ${member.name} from the team?`)) return;
    try {
      const res = await teamApi.removeMember(state.team.id, member.id);
      setState((prev) => ({ ...prev, team: res.data.team }));
      toast.success('Member removed');
    } catch (error) {
      toast.error(apiError(error, 'Could not remove the member'));
    }
  };

  const addMember = async (values) => {
    try {
      const res = await teamApi.addMember(state.team.id, values);
      setState((prev) => ({ ...prev, team: res.data.team }));
      setAddOpen(false);
      reset();
      toast.success('Member added');
    } catch (error) {
      const fields = fieldErrors(error);
      if (fields.email) setError('email', { message: fields.email });
      toast.error(apiError(error, 'Could not add the member'));
    }
  };

  if (state.loading) return <PageLoader label="Loading your team…" />;

  if (!state.team) {
    return (
      <EmptyState
        icon={Users}
        title="No team yet"
        message="Register a team for the current hackathon, or join one with an invite code."
        action={
          <Button to="/register" className="mt-2">
            Register a team
          </Button>
        }
      />
    );
  }

  const { team, hackathon } = state;
  const full = team.members.length >= Number(hackathon?.max_team_size || 4);

  return (
    <div className="space-y-6">
      <div className="panel p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brand">{team.track}</Badge>
              <Badge tone={{ pending: 'amber', approved: 'lime', rejected: 'red', disqualified: 'red' }[team.status]}>
                {team.status}
              </Badge>
              {team.table_no && <Badge tone="slate">Table {team.table_no}</Badge>}
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">{team.name}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {hackathon?.name} · registered {formatDateTime(team.created_at)}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-ink-900/60 px-4 py-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Invite code</p>
            <p className="mt-0.5 font-mono text-xl font-bold tracking-[0.18em] text-brand-200">{team.invite_code}</p>
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                onClick={copyInvite}
                className="flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] text-slate-300 hover:bg-white/5"
              >
                <Copy size={11} /> Copy
              </button>
              {isLeader && (
                <button
                  type="button"
                  onClick={regenerate}
                  disabled={busy}
                  className="flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] text-slate-300 hover:bg-white/5 disabled:opacity-50"
                >
                  <RefreshCw size={11} className={busy ? 'animate-spin' : ''} /> New
                </button>
              )}
            </div>
          </div>
        </div>

        {team.status === 'rejected' && team.rejection_reason && (
          <p className="mt-4 rounded-lg border border-red-500/25 bg-red-500/5 px-3.5 py-2.5 text-[12px] text-red-200">
            Admin note: {team.rejection_reason}
          </p>
        )}
      </div>

      <div className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-white">Roster</h3>
            <p className="text-[12px] text-slate-500">
              {team.members.length} / {hackathon?.max_team_size || 4} members
            </p>
          </div>
          {isLeader && (
            <Button size="sm" variant="secondary" icon={UserPlus} onClick={() => setAddOpen(true)} disabled={full}>
              Add member
            </Button>
          )}
        </div>

        <div className="mt-4 divide-y divide-white/[0.06]">
          {team.members.map((member) => (
            <div key={member.id} className="flex items-center gap-3 py-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500/15 text-[11px] font-semibold text-brand-200">
                {member.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-[13.5px] font-medium text-slate-200">
                  {member.name}
                  {member.is_leader && <Crown size={12} className="text-amber-300" />}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {member.email}
                  {member.college ? ` · ${member.college}` : ''}
                </p>
              </div>
              {member.phone && <span className="hidden text-[11px] text-slate-500 sm:block">{member.phone}</span>}
              {(isLeader && !member.is_leader) || Number(member.user_id) === Number(user.id) ? (
                <button
                  type="button"
                  onClick={() => removeMember(member)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-300"
                  aria-label={`Remove ${member.name}`}
                >
                  <Trash2 size={14} />
                </button>
              ) : null}
            </div>
          ))}
        </div>

        {full && <p className="mt-3 text-[11px] text-slate-500">Team is full — remove someone to add a new member.</p>}
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a teammate"
        description="They do not need an account — they can create one later with the same email."
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-member-form" loading={busy}>
              Add member
            </Button>
          </>
        }
      >
        <form
          id="add-member-form"
          onSubmit={handleSubmit(async (values) => {
            setBusy(true);
            await addMember(values);
            setBusy(false);
          })}
          className="space-y-4"
        >
          <Input label="Full name" placeholder="Member name" {...register('name')} error={errors.name?.message} />
          <Input label="Email" type="email" placeholder="member@example.com" {...register('email')} error={errors.email?.message} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Phone (optional)" placeholder="98XXXXXXXX" {...register('phone')} />
            <Input label="College (optional)" placeholder="Kasturi College" {...register('college')} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
