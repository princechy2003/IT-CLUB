import { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardCheck, Download, Eye, Printer, Search, Trash2, X } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import teamApi from '../../services/teamApi';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { TEAM_STATUSES } from '../../utils/constants';
import cn from '../../utils/cn';
import { formatDateTime } from '../../utils/formatters';

export default function AdminTeams() {
  const toast = useToast();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await teamApi.list({ status: status || undefined, search: search || undefined });
      setTeams(res.data.teams || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load teams'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [status, search]);

  const setTeamStatus = async (team, nextStatus, rejectionReason) => {
    setBusy(true);
    try {
      await teamApi.setStatus(team.id, { status: nextStatus, rejection_reason: rejectionReason });
      toast.success(`${team.name} marked ${nextStatus}`);
      setTeams((list) => list.map((item) => (item.id === team.id ? { ...item, status: nextStatus } : item)));
      setRejecting(null);
      setReason('');
    } catch (error) {
      toast.error(apiError(error, 'Could not update the team'));
    } finally {
      setBusy(false);
    }
  };

  const openDetail = async (team) => {
    setDetail({ team, members: [] });
    setDetailLoading(true);
    try {
      const res = await teamApi.detail(team.id);
      setDetail(res.data);
    } catch (error) {
      toast.error(apiError(error, 'Could not load the team'));
    } finally {
      setDetailLoading(false);
    }
  };

  const removeTeam = async (team) => {
    if (!window.confirm(`Delete team "${team.name}"? Its submission will be deleted too.`)) return;
    try {
      await teamApi.remove(team.id);
      setTeams((list) => list.filter((item) => item.id !== team.id));
      toast.success('Team deleted');
    } catch (error) {
      toast.error(apiError(error, 'Could not delete the team'));
    }
  };

  const downloadCsv = async (kind) => {
    try {
      const res = await adminApi.exportCsv(kind);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `kitc-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(`${kind} exported`);
    } catch (error) {
      toast.error(apiError(error, 'Could not export the CSV'));
    }
  };

  const toggleCheckIn = async (team) => {
    try {
      const res = await adminApi.setCheckIn(team.id, !team.checked_in_at);
      const checkedInAt = res.data.team.checked_in_at;
      setTeams((list) => list.map((item) => (item.id === team.id ? { ...item, checked_in_at: checkedInAt } : item)));
      setDetail((current) =>
        current && current.team?.id === team.id
          ? { ...current, team: { ...current.team, checked_in_at: checkedInAt } }
          : current
      );
      toast.success(checkedInAt ? `${team.name} checked in` : `Check-in cleared for ${team.name}`);
    } catch (error) {
      toast.error(apiError(error, 'Could not update check-in'));
    }
  };

  const counts = useMemo(
    () => ({
      total: teams.length,
      pending: teams.filter((team) => team.status === 'pending').length,
      approved: teams.filter((team) => team.status === 'approved').length,
    }),
    [teams]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-3 text-slate-500" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search team or code…"
              className="h-10 w-56 rounded-xl border border-white/10 bg-ink-900/80 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-400 focus:outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
          >
            <option value="">All statuses</option>
            {TEAM_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-1 text-[12px] text-slate-500">
            {counts.total} teams · {counts.pending} pending · {counts.approved} approved ·{' '}
            {teams.filter((team) => team.checked_in_at).length} checked in
          </p>
          {[
            ['teams', 'Teams'],
            ['participants', 'Participants'],
            ['submissions', 'Submissions'],
          ].map(([kind, label]) => (
            <Button
              key={kind}
              type="button"
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={() => downloadCsv(kind)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading teams…" />
      ) : teams.length === 0 ? (
        <EmptyState title="No teams found" message="Adjust the filters or wait for registrations." />
      ) : (
        <div className="panel overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Team</th>
                  <th className="hidden sm:table-cell">Leader</th>
                  <th>Track</th>
                  <th className="hidden lg:table-cell">Registered</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr key={team.id}>
                    <td>
                      <p className="font-medium text-slate-200">{team.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {team.invite_code} · {team.member_count} members
                      </p>
                    </td>
                    <td className="hidden text-slate-400 sm:table-cell">
                      <p>{team.leader_name}</p>
                      <p className="text-[11px] text-slate-500">{team.leader_email}</p>
                    </td>
                    <td className="text-slate-400">{team.track}</td>
                    <td className="hidden text-[12px] text-slate-500 lg:table-cell">{formatDateTime(team.created_at)}</td>
                    <td>
                      <Badge tone={{ pending: 'amber', approved: 'lime', rejected: 'red', disqualified: 'red' }[team.status]}>
                        {team.status}
                      </Badge>
                      {team.checked_in_at && (
                        <span className="mt-1 block text-[10px] font-medium text-lime-300">checked in</span>
                      )}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        {team.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => setTeamStatus(team, 'approved')}
                            className="rounded-lg p-1.5 text-lime-300 hover:bg-lime-400/10"
                            aria-label="Approve team"
                          >
                            <Check size={16} />
                          </button>
                        )}
                        {(team.status === 'pending' || team.status === 'approved') && (
                          <button
                            type="button"
                            onClick={() => setRejecting(team)}
                            className="rounded-lg p-1.5 text-amber-300 hover:bg-amber-400/10"
                            aria-label="Reject team"
                          >
                            <X size={16} />
                          </button>
                        )}
                        {team.status === 'approved' && (
                          <button
                            type="button"
                            onClick={() => toggleCheckIn(team)}
                            className={cn(
                              'rounded-lg p-1.5 hover:bg-white/[0.06]',
                              team.checked_in_at ? 'text-lime-300' : 'text-slate-400'
                            )}
                            aria-label={team.checked_in_at ? 'Undo check-in' : 'Check in team'}
                            title={team.checked_in_at ? 'Undo check-in' : 'Check in team'}
                          >
                            <ClipboardCheck size={16} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openDetail(team)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-brand-200"
                          aria-label="View team"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeTeam(team)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                          aria-label="Delete team"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.team?.name || 'Team'}
        description={detail?.team?.track}
        size="lg"
      >
        {detailLoading ? (
          <PageLoader label="Loading roster…" />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 text-[12px] sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Status', detail?.team?.status],
                ['Invite code', detail?.team?.invite_code],
                ['Table', detail?.team?.table_no || '—'],
                [
                  'Check-in',
                  detail?.team?.checked_in_at ? formatDateTime(detail.team.checked_in_at) : 'Not yet',
                ],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
                  <p className="text-slate-200 capitalize">{value}</p>
                </div>
              ))}
            </div>

            <div>
              <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Members</h4>
              <div className="divide-y divide-white/[0.06]">
                {(detail?.team?.members || []).map((member) => (
                  <div key={member.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <p className="text-[13px] text-slate-200">
                        {member.name} {member.is_leader && <span className="text-[10px] text-amber-300">· leader</span>}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {member.email} {member.phone ? `· ${member.phone}` : ''}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-500">{member.college || '—'}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={ClipboardCheck}
                onClick={() => detail?.team && toggleCheckIn(detail.team)}
              >
                {detail?.team?.checked_in_at ? 'Undo check-in' : 'Check in'}
              </Button>
              {detail?.team?.invite_code && (
                <Button
                  size="sm"
                  variant="outline"
                  icon={Printer}
                  href={`/certificate/${detail.team.invite_code}`}
                >
                  Certificates
                </Button>
              )}
            </div>

            {detail?.submission && (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Submission</h4>
                <p className="mt-1 text-[14px] font-medium text-slate-200">{detail.submission.project_name}</p>
                <p className="text-[12px] text-slate-500">{detail.submission.tagline}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(rejecting)}
        onClose={() => setRejecting(null)}
        title={`Reject ${rejecting?.name || 'team'}`}
        description="The team leader will see this note on their dashboard."
        footer={
          <>
            <Button variant="ghost" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={busy}
              onClick={() => rejecting && setTeamStatus(rejecting, 'rejected', reason)}
            >
              Reject team
            </Button>
          </>
        }
      >
        <Input
          as="textarea"
          rows={3}
          label="Reason (optional)"
          placeholder="Incomplete roster, duplicate registration…"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </Modal>
    </div>
  );
}
