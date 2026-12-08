import { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Users } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { teamSchema } from '../../utils/validators';
import cn from '../../utils/cn';

const blankMember = { name: '', email: '', phone: '', college: '' };

export default function TeamForm({ hackathon, submitting, onSubmit, error }) {
  const minSize = Number(hackathon?.min_team_size || 2);
  const maxSize = Number(hackathon?.max_team_size || 4);
  const tracks = (hackathon?.tracks || []).map((track) => track.name);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(teamSchema(minSize)),
    defaultValues: {
      name: '',
      track: tracks[0] || '',
      members: Array.from({ length: Math.max(minSize - 1, 0) }, () => ({ ...blankMember })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'members' });

  useEffect(() => {
    if (!error) return;
    if (error.field && error.message) setError(error.field, { message: error.message });
  }, [error, setError]);

  const submit = handleSubmit((values) =>
    onSubmit({
      ...values,
      hackathon_id: hackathon?.id,
      members: values.members.map((member) => ({
        ...member,
        phone: member.phone || undefined,
        college: member.college || undefined,
      })),
    })
  );

  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="rounded-2xl border border-white/[0.07] bg-ink-900/40 p-5">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400">Team basics</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Team name"
            placeholder="e.g. Code Chautari"
            {...register('name')}
            error={errors.name?.message}
            hint="This appears on the leaderboard."
          />
          <Input
            label="Track"
            as="select"
            options={tracks.length ? tracks.map((name) => ({ value: name, label: name })) : [{ value: '', label: 'No tracks published' }]}
            {...register('track')}
            error={errors.track?.message}
          />
        </div>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-400">Teammates</h3>
            <p className="mt-1 text-xs text-slate-500">
              Teams need {minSize}–{maxSize} members. You are added automatically as team leader.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-slate-400">
            <Users size={12} /> {fields.length + 1} / {maxSize}
          </span>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-brand-500/20 bg-brand-500/[0.06] px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500/20 text-xs font-semibold text-brand-600">
              You
            </span>
            <div className="text-sm text-slate-300">
              Team leader <span className="text-slate-500">— your account is added as the first member.</span>
            </div>
          </div>

          {fields.map((field, index) => (
            <div key={field.id} className="rounded-2xl border border-white/[0.07] bg-ink-900/40 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-500">Member {index + 2}</p>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-300"
                  aria-label={`Remove member ${index + 2}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Full name"
                  placeholder="Full name"
                  {...register(`members.${index}.name`)}
                  error={errors.members?.[index]?.name?.message}
                />
                <Input
                  label="Email"
                  type="email"
                  placeholder="teammate@example.com"
                  {...register(`members.${index}.email`)}
                  error={errors.members?.[index]?.email?.message}
                />
                <Input label="Phone (optional)" placeholder="98XXXXXXXX" {...register(`members.${index}.phone`)} />
                <Input label="College (optional)" placeholder="Kasturi College" {...register(`members.${index}.college`)} />
              </div>
            </div>
          ))}
        </div>

        {errors.members?.message && <p className="mt-3 text-xs font-medium text-red-400">{errors.members.message}</p>}
        {errors.members?.root?.message && <p className="mt-3 text-xs font-medium text-red-400">{errors.members.root.message}</p>}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={Plus}
          className={cn('mt-4', fields.length + 1 >= maxSize && 'hidden')}
          onClick={() => append({ ...blankMember })}
        >
          Add teammate
        </Button>
      </div>

      {error?.message && !error.field && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error.message}</p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-6">
        <Button type="submit" loading={submitting} size="lg">
          Register team
        </Button>
        <p className="text-xs text-slate-500">
          By registering you agree to the hackathon rules. An admin will approve your team.
        </p>
      </div>
    </form>
  );
}
