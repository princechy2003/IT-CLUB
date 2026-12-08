import { useEffect, useState } from 'react';
import { Gavel, Star } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { submissionApi } from '../../services/teamApi';
import { apiError } from '../../services/api';
import { SCORE_CRITERIA, MAX_CRITERION_SCORE } from '../../utils/constants';
import { formatDateTime, formatScore } from '../../utils/formatters';

const emptyScores = { innovation: 7, technical: 7, design: 7, impact: 7, presentation: 7 };

export default function JudgeScoring() {
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [scores, setScores] = useState(emptyScores);
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [profileRes, subsRes] = await Promise.all([adminApi.judgeProfile(), submissionApi.list()]);
      setProfile(profileRes.data.judge);
      setSubmissions(subsRes.data.submissions || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load the scoring queue'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openScore = (submission) => {
    setActive(submission);
    const mine = submission.my_score;
    setScores({
      innovation: mine?.innovation ?? 7,
      technical: mine?.technical ?? 7,
      design: mine?.design ?? 7,
      impact: mine?.impact ?? 7,
      presentation: mine?.presentation ?? 7,
    });
    setFeedback(mine?.feedback || '');
  };

  const total = SCORE_CRITERIA.reduce((sum, criteria) => sum + Number(scores[criteria.key] || 0), 0);

  const submitScore = async () => {
    setSaving(true);
    try {
      await submissionApi.score(active.id, { ...scores, feedback });
      toast.success('Score saved');
      setActive(null);
      load();
    } catch (error) {
      toast.error(apiError(error, 'Could not save the score'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading your scoring queue…" />;

  const pending = submissions.filter((submission) => !submission.my_score);
  const scored = submissions.filter((submission) => submission.my_score);

  return (
    <div className="space-y-6">
      <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Scoring queue</h2>
          <p className="mt-1 text-[13px] text-slate-400">
            {profile?.organization ? `${profile.organization} · ` : ''}
            {pending.length} project{pending.length === 1 ? '' : 's'} awaiting your review
          </p>
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <p className="font-display text-xl font-bold text-white">{pending.length}</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Pending</p>
          </div>
          <div>
            <p className="font-display text-xl font-bold text-lime-300">{scored.length}</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">Scored</p>
          </div>
        </div>
      </div>

      {submissions.length === 0 ? (
        <EmptyState icon={Gavel} title="No projects to score yet" message="Submissions appear here as soon as teams submit." />
      ) : (
        <div className="space-y-3">
          {[...pending, ...scored].map((submission) => (
            <div key={submission.id} className="panel flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-semibold text-white">{submission.project_name}</h3>
                  {submission.my_score ? (
                    <Badge tone="lime">Scored {formatScore(submission.my_score.total)}/50</Badge>
                  ) : (
                    <Badge tone="amber">Awaiting score</Badge>
                  )}
                </div>
                <p className="mt-1 text-[13px] text-slate-400">
                  {submission.team_name} · {submission.track}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Submitted {formatDateTime(submission.submitted_at)} · {submission.score_count} score(s) so far
                </p>
              </div>
              <Button size="sm" variant={submission.my_score ? 'secondary' : 'primary'} icon={Star} onClick={() => openScore(submission)}>
                {submission.my_score ? 'Edit score' : 'Score project'}
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? `Score: ${active.project_name}` : ''}
        description="Each criterion is out of 10. Total is out of 50."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setActive(null)}>
              Cancel
            </Button>
            <Button onClick={submitScore} loading={saving}>
              Save score ({total}/50)
            </Button>
          </>
        }
      >
        {active && (
          <div className="space-y-5">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm leading-relaxed text-slate-400">
              <p className="text-[13px] text-slate-300">{active.tagline}</p>
              <p className="mt-2">{active.description}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-[12px]">
                {active.repo_url && (
                  <a href={active.repo_url} target="_blank" rel="noreferrer" className="text-brand-300">
                    Repository ↗
                  </a>
                )}
                {active.demo_url && (
                  <a href={active.demo_url} target="_blank" rel="noreferrer" className="text-brand-300">
                    Live demo ↗
                  </a>
                )}
                {active.video_url && (
                  <a href={active.video_url} target="_blank" rel="noreferrer" className="text-brand-300">
                    Demo video ↗
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {SCORE_CRITERIA.map((criteria) => (
                <div key={criteria.key}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor={criteria.key} className="text-[13px] font-medium text-slate-200">
                      {criteria.label}
                      <span className="ml-1.5 text-[11px] font-normal text-slate-500">{criteria.hint}</span>
                    </label>
                    <span className="font-mono text-sm text-brand-200">{scores[criteria.key]}/10</span>
                  </div>
                  <input
                    id={criteria.key}
                    type="range"
                    min={0}
                    max={MAX_CRITERION_SCORE}
                    step={1}
                    value={scores[criteria.key]}
                    onChange={(event) => setScores((prev) => ({ ...prev, [criteria.key]: Number(event.target.value) }))}
                    className="w-full accent-brand-500"
                  />
                </div>
              ))}
            </div>

            <Input
              as="textarea"
              rows={3}
              label="Feedback for the team"
              placeholder="What stood out? What should they improve?"
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
