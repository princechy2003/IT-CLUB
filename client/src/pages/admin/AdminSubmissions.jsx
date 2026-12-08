import { useEffect, useState } from 'react';
import { Eye, FolderKanban } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { submissionApi } from '../../services/teamApi';
import { apiError } from '../../services/api';
import { SUBMISSION_STATUSES } from '../../utils/constants';
import { formatDateTime, formatScore } from '../../utils/formatters';

export default function AdminSubmissions() {
  const toast = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await submissionApi.list({ status: status || undefined });
      setSubmissions(res.data.submissions || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load submissions'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const openDetail = async (submission) => {
    setDetail({ submission, scores: [] });
    setDetailLoading(true);
    try {
      const res = await submissionApi.detail(submission.id);
      setDetail(res.data.submission);
    } catch (error) {
      toast.error(apiError(error, 'Could not load the submission'));
    } finally {
      setDetailLoading(false);
    }
  };

  const changeStatus = async (submission, nextStatus) => {
    setBusy(true);
    try {
      await submissionApi.setStatus(submission.id, { status: nextStatus });
      toast.success(`Marked ${nextStatus}`);
      setSubmissions((list) => list.map((item) => (item.id === submission.id ? { ...item, status: nextStatus } : item)));
      setDetail((prev) => (prev ? { ...prev, status: nextStatus } : prev));
    } catch (error) {
      toast.error(apiError(error, 'Could not update the submission'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
        >
          <option value="">All submissions</option>
          {SUBMISSION_STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <p className="text-[12px] text-slate-500">{submissions.length} submissions</p>
      </div>

      {loading ? (
        <PageLoader label="Loading submissions…" />
      ) : submissions.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No submissions yet" message="Teams submit projects from their participant dashboard." />
      ) : (
        <div className="panel overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Project</th>
                  <th className="hidden sm:table-cell">Team</th>
                  <th className="hidden lg:table-cell">Submitted</th>
                  <th>Status</th>
                  <th className="text-right">Score</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <p className="font-medium text-slate-200">{submission.project_name}</p>
                      <p className="text-[11px] text-slate-500">{submission.tagline}</p>
                    </td>
                    <td className="hidden text-slate-400 sm:table-cell">{submission.team_name}</td>
                    <td className="hidden text-[12px] text-slate-500 lg:table-cell">{formatDateTime(submission.submitted_at)}</td>
                    <td>
                      <Badge tone={submission.status === 'scored' ? 'lime' : submission.status === 'disqualified' ? 'red' : 'brand'}>
                        {submission.status}
                      </Badge>
                    </td>
                    <td className="text-right font-mono text-slate-300">
                      {submission.average_score != null ? formatScore(submission.average_score) : '—'}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openDetail(submission)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-brand-200"
                          aria-label="View submission"
                        >
                          <Eye size={16} />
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
        title={detail?.project_name || 'Submission'}
        description={detail ? `${detail.team_name} · ${detail.track}` : ''}
        size="xl"
      >
        {detailLoading ? (
          <PageLoader label="Loading details…" />
        ) : detail ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={detail.status === 'scored' ? 'lime' : 'brand'}>{detail.status}</Badge>
              <span className="text-[11px] text-slate-500">
                Submitted {formatDateTime(detail.submitted_at)} · Average {formatScore(detail.average_score)}/50
              </span>
            </div>

            <p className="text-[13px] leading-relaxed text-slate-300">{detail.description}</p>
            {detail.problem_statement && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Problem</h4>
                <p className="mt-1 text-[13px] text-slate-400">{detail.problem_statement}</p>
              </div>
            )}
            {detail.tech_stack?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {detail.tech_stack.map((tech) => (
                  <span key={tech} className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] text-slate-400">
                    {tech}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-3 text-[12px]">
              {detail.repo_url && <a href={detail.repo_url} target="_blank" rel="noreferrer" className="text-brand-300">Repository ↗</a>}
              {detail.demo_url && <a href={detail.demo_url} target="_blank" rel="noreferrer" className="text-brand-300">Live demo ↗</a>}
              {detail.video_url && <a href={detail.video_url} target="_blank" rel="noreferrer" className="text-brand-300">Video ↗</a>}
            </div>

            <div>
              <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Judge scores ({(detail.scores || []).length})
              </h4>
              {(detail.scores || []).length === 0 ? (
                <p className="text-[12px] text-slate-500">No scores yet.</p>
              ) : (
                <div className="space-y-2">
                  {detail.scores.map((score) => (
                    <div key={score.id} className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[12.5px] text-slate-200">{score.judge_name}</p>
                        <p className="font-mono text-[12px] text-brand-200">{formatScore(score.total)}/50</p>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Innovation {score.innovation} · Technical {score.technical} · Design {score.design} · Impact{' '}
                        {score.impact} · Presentation {score.presentation}
                      </p>
                      {score.feedback && <p className="mt-1 text-[11px] italic text-slate-400">“{score.feedback}”</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
              <Button
                size="sm"
                variant="secondary"
                loading={busy}
                onClick={() => changeStatus(detail, 'under_review')}
              >
                Mark under review
              </Button>
              <Button size="sm" variant="danger" loading={busy} onClick={() => changeStatus(detail, 'disqualified')}>
                Disqualify
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
