import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Gavel, Plus, Power, Trash2 } from 'lucide-react';
import { z } from 'zod';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import hackApi from '../../services/hackApi';
import { apiError, fieldErrors } from '../../services/api';
import { passwordSchema } from '../../utils/validators';

const judgeSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email: z.string().trim().email('Enter a valid email'),
  password: passwordSchema,
  hackathon_id: z.coerce.number().int().positive('Select a hackathon'),
  expertise: z.string().trim().optional(),
  organization: z.string().trim().optional(),
  bio: z.string().trim().optional(),
});

export default function AdminJudges() {
  const toast = useToast();
  const [judges, setJudges] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(judgeSchema) });

  const load = async () => {
    setLoading(true);
    try {
      const [judgeRes, hackRes] = await Promise.all([adminApi.judges(), hackApi.listAll()]);
      setJudges(judgeRes.data.judges || []);
      const list = hackRes.data.hackathons || [];
      setHackathons(list);
      reset((prev) => ({ ...prev, hackathon_id: list[0]?.id || '' }));
    } catch (error) {
      toast.error(apiError(error, 'Could not load judges'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addJudge = async (values) => {
    setSaving(true);
    try {
      await adminApi.createJudge(values);
      toast.success('Judge added — share their password securely');
      setOpen(false);
      reset({ name: '', email: '', password: '', hackathon_id: hackathons[0]?.id || '', expertise: '', organization: '', bio: '' });
      load();
    } catch (error) {
      const fields = fieldErrors(error);
      Object.entries(fields).forEach(([field, message]) => setError(field, { message }));
      toast.error(apiError(error, 'Could not add the judge'));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (judge) => {
    try {
      await adminApi.updateJudge(judge.id, { is_active: !judge.is_active });
      setJudges((list) => list.map((item) => (item.id === judge.id ? { ...item, is_active: !item.is_active } : item)));
    } catch (error) {
      toast.error(apiError(error, 'Could not update the judge'));
    }
  };

  const remove = async (judge) => {
    if (!window.confirm(`Remove ${judge.name} from the judging panel?`)) return;
    try {
      await adminApi.removeJudge(judge.id);
      toast.success('Judge removed');
      load();
    } catch (error) {
      toast.error(apiError(error, 'Could not remove the judge'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-500">{judges.length} judges across all editions</p>
        <Button icon={Plus} onClick={() => setOpen(true)}>
          Add judge
        </Button>
      </div>

      {loading ? (
        <PageLoader label="Loading judges…" />
      ) : judges.length === 0 ? (
        <EmptyState icon={Gavel} title="No judges yet" message="Add industry mentors to start scoring submissions." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {judges.map((judge) => (
            <div key={judge.id} className="panel p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-white">{judge.name}</h3>
                    <Badge tone={judge.is_active ? 'lime' : 'slate'}>{judge.is_active ? 'active' : 'inactive'}</Badge>
                  </div>
                  <p className="truncate text-[12px] text-slate-500">{judge.email}</p>
                  <p className="mt-1 text-[12px] text-slate-400">
                    {judge.organization || 'Independent'} · {judge.hackathon_name}
                  </p>
                  {judge.expertise && <p className="mt-1 text-[11px] text-slate-500">{judge.expertise}</p>}
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => toggleActive(judge)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-amber-300"
                    aria-label="Toggle judge active"
                  >
                    <Power size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(judge)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                    aria-label="Remove judge"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-slate-500">{judge.scored_count} projects scored</p>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a judge"
        description="Creates a judge account and assigns it to an edition."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="judge-form" loading={saving}>
              Add judge
            </Button>
          </>
        }
      >
        <form id="judge-form" onSubmit={handleSubmit(addJudge)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name" placeholder="Sujata Karki" {...register('name')} error={errors.name?.message} />
            <Input label="Email" type="email" placeholder="judge@example.com" {...register('email')} error={errors.email?.message} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Temporary password"
              type="text"
              placeholder="At least 8 characters"
              {...register('password')}
              error={errors.password?.message}
              hint="Share this with the judge directly."
            />
            <Input
              label="Hackathon"
              as="select"
              options={hackathons.map((hackathon) => ({
                value: hackathon.id,
                label: `${hackathon.name}${hackathon.edition ? ` · ${hackathon.edition}` : ''}`,
              }))}
              {...register('hackathon_id')}
              error={errors.hackathon_id?.message}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Organisation" placeholder="CloudWorks Asia" {...register('organization')} />
            <Input label="Expertise" placeholder="Backend, cloud, ML" {...register('expertise')} />
          </div>
          <Input as="textarea" rows={3} label="Short bio" {...register('bio')} />
        </form>
      </Modal>
    </div>
  );
}
