import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

const schema = z.object({
  title: z.string().trim().min(3, 'Title is required'),
  body: z.string().trim().min(5, 'Body is required'),
  category: z.enum(['general', 'hackathon', 'deadline', 'result', 'event']),
  is_pinned: z.boolean().optional(),
  is_published: z.boolean().optional(),
});

export default function AdminAnnouncements() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { category: 'general', is_pinned: false, is_published: true },
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.announcements();
      setItems(res.data.announcements || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load announcements'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset({ title: '', body: '', category: 'general', is_pinned: false, is_published: true });
    setOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    reset({
      title: item.title,
      body: item.body,
      category: item.category,
      is_pinned: item.is_pinned,
      is_published: item.is_published,
    });
    setOpen(true);
  };

  const save = async (values) => {
    setSaving(true);
    try {
      if (editing) await adminApi.updateAnnouncement(editing.id, values);
      else await adminApi.createAnnouncement(values);
      toast.success(editing ? 'Announcement updated' : 'Announcement published');
      setOpen(false);
      load();
    } catch (error) {
      toast.error(apiError(error, 'Could not save the announcement'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await adminApi.removeAnnouncement(item.id);
      setItems((list) => list.filter((entry) => entry.id !== item.id));
      toast.success('Announcement deleted');
    } catch (error) {
      toast.error(apiError(error, 'Could not delete the announcement'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-500">{items.length} announcements</p>
        <Button icon={Plus} onClick={openCreate}>
          New announcement
        </Button>
      </div>

      {loading ? (
        <PageLoader label="Loading announcements…" />
      ) : items.length === 0 ? (
        <EmptyState icon={Megaphone} title="Nothing announced yet" message="Post deadlines, results and updates here." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="brand">{item.category}</Badge>
                    {item.is_pinned && <Badge tone="amber">pinned</Badge>}
                    {!item.is_published && <Badge tone="slate">draft</Badge>}
                    <span className="text-[11px] text-slate-500">{formatDateTime(item.published_at)}</span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-[13px] text-slate-400">{item.body}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-brand-200"
                    aria-label="Edit announcement"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                    aria-label="Delete announcement"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit announcement' : 'New announcement'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="announcement-form" loading={saving}>
              {editing ? 'Save' : 'Publish'}
            </Button>
          </>
        }
      >
        <form id="announcement-form" onSubmit={handleSubmit(save)} className="space-y-4">
          <Input label="Title" {...register('title')} error={errors.title?.message} />
          <Input as="textarea" rows={6} label="Body" {...register('body')} error={errors.body?.message} />
          <Input
            label="Category"
            as="select"
            options={[
              { value: 'general', label: 'General' },
              { value: 'hackathon', label: 'Hackathon' },
              { value: 'deadline', label: 'Deadline' },
              { value: 'result', label: 'Result' },
              { value: 'event', label: 'Event' },
            ]}
            {...register('category')}
          />
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-[13px] text-slate-300">
              <input type="checkbox" className="h-4 w-4 accent-brand-500" {...register('is_pinned')} />
              Pin to top
            </label>
            <label className="flex items-center gap-2 text-[13px] text-slate-300">
              <input type="checkbox" className="h-4 w-4 accent-brand-500" {...register('is_published')} />
              Publish immediately
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
