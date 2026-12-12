import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, CheckCircle2, FileImage, Upload } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import useFetch from '../../hooks/useFetch';
import teamApi, { submissionApi } from '../../services/teamApi';
import { apiError, fieldErrors } from '../../services/api';
import { projectSchema } from '../../utils/validators';
import { formatDateTime, splitList } from '../../utils/formatters';

export default function SubmitProject() {
  const toast = useToast();
  const { data, loading, refetch } = useFetch(() => submissionApi.summary(), []);
  const [files, setFiles] = useState([]);
  const [imageLinks, setImageLinks] = useState('');
  const [serverError, setServerError] = useState('');
  const [saved, setSaved] = useState(false);

  // The API answers { success, data: { hackathon, team, submission } }.
  const summary = data?.data ?? data;
  const team = summary?.team;
  const submission = summary?.submission;
  const hackathon = summary?.hackathon;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(projectSchema) });

  useEffect(() => {
    if (!submission) return;
    reset({
      project_name: submission.project_name || '',
      tagline: submission.tagline || '',
      description: submission.description || '',
      problem_statement: submission.problem_statement || '',
      tech_stack: (submission.tech_stack || []).join(', '),
      repo_url: submission.repo_url || '',
      demo_url: submission.demo_url || '',
      video_url: submission.video_url || '',
    });
    // Keep any screenshot already attached, so an edit does not drop it.
    if (submission.screenshot_url) setImageLinks(submission.screenshot_url);
  }, [submission, reset]);

  const onSubmit = async (values) => {
    setServerError('');
    setSaved(false);
    try {
      await teamApi.submit({
        ...values,
        tech_stack: splitList(values.tech_stack),
        screenshots: files,
        screenshot_url: imageLinks.trim(),
        hackathon_id: hackathon?.id,
      });
      setSaved(true);
      toast.success(submission ? 'Submission updated' : 'Project submitted');
      setFiles([]);
      refetch();
    } catch (error) {
      const fields = fieldErrors(error);
      Object.entries(fields).forEach(([field, message]) => setError(field, { message }));
      setServerError(apiError(error, 'Could not save your submission'));
    }
  };

  if (loading) return <PageLoader label="Checking your submission…" />;

  if (!team) {
    return (
      <EmptyState
        icon={Upload}
        title="You need a team first"
        message="Only registered teams can submit a project. Register your team, then come back here."
        action={
          <Button to="/register" className="mt-2">
            Register a team
          </Button>
        }
      />
    );
  }

  if (team.status !== 'approved') {
    return (
      <div className="panel flex flex-col items-center gap-3 p-10 text-center">
        <AlertTriangle className="h-8 w-8 text-amber-300" />
        <h2 className="font-display text-xl font-semibold text-white">Submission locked</h2>
        <p className="max-w-md text-sm leading-relaxed text-slate-400">
          {team.status === 'pending'
            ? 'Your team is awaiting admin approval. You will be able to submit as soon as it is approved.'
            : 'Only approved teams can submit a project. Contact the organisers if you think your team was rejected by mistake.'}
        </p>
        <Badge tone={team.status === 'pending' ? 'amber' : 'red'}>{team.status}</Badge>
        <Button to="/dashboard/my-team" variant="secondary" className="mt-2">
          View my team
        </Button>
      </div>
    );
  }

  const deadlinePassed = hackathon?.submission_deadline && new Date(hackathon.submission_deadline) < new Date();

  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            {submission ? 'Update your submission' : 'Submit your project'}
          </h2>
          <p className="mt-1 text-[13px] text-slate-400">
            {hackathon?.submission_deadline
              ? `Deadline: ${formatDateTime(hackathon.submission_deadline)}`
              : 'No submission deadline set.'}
            {submission ? ` · Last saved ${formatDateTime(submission.updated_at)}` : ''}
          </p>
        </div>
        {submission && <Badge tone={submission.status === 'scored' ? 'lime' : 'brand'}>{submission.status}</Badge>}
      </div>

      {deadlinePassed && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-400/5 px-4 py-3 text-sm text-amber-200">
          The submission deadline has passed. You can view your submission, but new edits will be rejected.
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-lime-400/30 bg-lime-400/5 px-4 py-3 text-sm text-lime-200">
          <CheckCircle2 size={16} /> Saved. Judges will review the latest version after the deadline.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="panel space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Project name"
            placeholder="e.g. Sahaj Nagar"
            {...register('project_name')}
            error={errors.project_name?.message}
          />
          <Input
            label="One-line pitch"
            placeholder="Report civic issues in three taps"
            {...register('tagline')}
            error={errors.tagline?.message}
          />
        </div>

        <Input
          as="textarea"
          rows={4}
          label="What did you build?"
          placeholder="Describe the product, who it is for and what makes it different…"
          {...register('description')}
          error={errors.description?.message}
        />

        <Input
          as="textarea"
          rows={3}
          label="Problem statement"
          placeholder="What real problem does this solve?"
          {...register('problem_statement')}
          error={errors.problem_statement?.message}
        />

        <Input
          label="Tech stack"
          placeholder="React, Node.js, MySQL"
          hint="Comma separated."
          {...register('tech_stack')}
          error={errors.tech_stack?.message}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Repository URL" placeholder="https://github.com/…" {...register('repo_url')} error={errors.repo_url?.message} />
          <Input label="Live demo URL" placeholder="https://…" {...register('demo_url')} error={errors.demo_url?.message} />
        </div>

        <Input label="Demo video URL" placeholder="https://youtube.com/…" {...register('video_url')} error={errors.video_url?.message} />

        <div>
          <label className="label" htmlFor="screenshots">
            Screenshots (optional)
          </label>
          <label
            htmlFor="screenshots"
            className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-white/15 bg-ink-900/50 px-4 py-7 text-center transition hover:border-brand-400/50"
          >
            <FileImage size={20} className="text-brand-300" />
            <span className="text-[13px] text-slate-300">Upload up to 3 images (PNG, JPG, WebP · max 5 MB each)</span>
            <span className="text-[11px] text-slate-500">Click to choose files</span>
          </label>
          <input
            id="screenshots"
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(event) => setFiles(Array.from(event.target.files || []).slice(0, 3))}
          />
          {files.length > 0 && (
            <ul className="mt-2 space-y-1 text-[12px] text-slate-400">
              {files.map((file) => (
                <li key={file.name}>· {file.name}</li>
              ))}
            </ul>
          )}
          <Input
            containerClassName="mt-3"
            label="Or paste screenshot links from online"
            placeholder="https://images.example.com/shot1.png, https://images.example.com/shot2.png"
            hint="Separate up to 3 links with a comma. The images you upload replace these links."
            value={imageLinks}
            onChange={(event) => setImageLinks(event.target.value)}
            disabled={deadlinePassed}
          />
          {submission?.screenshot_url && files.length === 0 && (
            <p className="mt-2 text-[11px] text-slate-500">A previous screenshot is attached. Upload new files to replace it.</p>
          )}
        </div>

        {serverError && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{serverError}</p>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-5">
          <Button type="submit" loading={isSubmitting} disabled={deadlinePassed}>
            {submission ? 'Update submission' : 'Submit project'}
          </Button>
          <p className="text-[11px] text-slate-500">Only the team leader can submit.</p>
        </div>
      </form>
    </div>
  );
}
