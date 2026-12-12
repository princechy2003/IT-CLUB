import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarPlus, CheckCircle2, Download, Eye, EyeOff, Pencil, Star, Trash2, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import eventApi from '../../services/eventApi';
import adminApi from '../../services/adminApi';
import { apiError, fieldErrors } from '../../services/api';
import { eventSchema } from '../../utils/validators';
import { EVENT_CATEGORIES, EVENT_MODES } from '../../utils/constants';
import { formatDateTime, splitList, toInputDateTime } from '../../utils/formatters';

const defaults = {
  title: '',
  summary: '',
  description: '',
  category: 'workshop',
  start_at: '',
  end_at: '',
  venue: '',
  mode: 'offline',
  registration_url: '',
  capacity: '',
  status: 'draft',
  is_featured: false,
  tags: '',
};

export default function AdminEvents() {
  const toast = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [attendees, setAttendees] = useState(null);
  const [attendeeLoading, setAttendeeLoading] = useState(false);
  const [checkingId, setCheckingId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(eventSchema), defaultValues: defaults });

  const load = async () => {
    setLoading(true);
    try {
      const res = await eventApi.listAdmin();
      setEvents(res.data.events || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load events'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset(defaults);
    setModalOpen(true);
  };

  const openEdit = (event) => {
    setEditing(event);
    reset({
      title: event.title || '',
      summary: event.summary || '',
      description: event.description || '',
      category: event.category || 'workshop',
      start_at: toInputDateTime(event.start_at),
      end_at: toInputDateTime(event.end_at),
      venue: event.venue || '',
      mode: event.mode || 'offline',
      registration_url: event.registration_url || '',
      capacity: event.capacity || '',
      status: event.status || 'draft',
      is_featured: Boolean(event.is_featured),
      tags: (event.tags || []).join(', '),
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        start_at: new Date(values.start_at).toISOString(),
        end_at: values.end_at ? new Date(values.end_at).toISOString() : null,
        capacity: values.capacity ? Number(values.capacity) : null,
        tags: splitList(values.tags),
      };
      if (editing) await eventApi.update(editing.id, payload);
      else await eventApi.create(payload);
      toast.success(editing ? 'Event updated' : 'Event created');
      setModalOpen(false);
      load();
    } catch (error) {
      const fields = fieldErrors(error);
      Object.entries(fields).forEach(([field, message]) => setError(field, { message }));
      toast.error(apiError(error, 'Could not save the event'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (event) => {
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    try {
      await eventApi.remove(event.id);
      setEvents((list) => list.filter((item) => item.id !== event.id));
      toast.success('Event deleted');
    } catch (error) {
      toast.error(apiError(error, 'Could not delete the event'));
    }
  };

  // Draft events stay saved but never reach the public calendar.
  const toggleHidden = async (event) => {
    const status = event.status === 'published' ? 'draft' : 'published';
    try {
      await eventApi.update(event.id, { status });
      setEvents((list) => list.map((item) => (item.id === event.id ? { ...item, status } : item)));
      toast.success(status === 'published' ? 'Event is on the site' : 'Event is hidden from the site');
    } catch (error) {
      toast.error(apiError(error, 'Could not update the event'));
    }
  };

  const toggleFeatured = async (event) => {
    try {
      await eventApi.update(event.id, { is_featured: !event.is_featured });
      setEvents((list) => list.map((item) => (item.id === event.id ? { ...item, is_featured: !item.is_featured } : item)));
    } catch (error) {
      toast.error(apiError(error, 'Could not update the event'));
    }
  };

  const openAttendees = async (event) => {
    setAttendees({ event, registrations: [] });
    setAttendeeLoading(true);
    try {
      const res = await adminApi.registrations(event.id);
      setAttendees({ event: res.data.event, registrations: res.data.registrations || [] });
    } catch (error) {
      toast.error(apiError(error, 'Could not load the attendee list'));
      setAttendees(null);
    } finally {
      setAttendeeLoading(false);
    }
  };

  const toggleCheckIn = async (registration) => {
    setCheckingId(registration.id);
    try {
      const res = await adminApi.setRegistrationCheckIn(registration.id, !registration.checked_in_at);
      const updated = res.data.registration;
      setAttendees((prev) => ({
        ...prev,
        registrations: prev.registrations.map((row) => (row.id === updated.id ? updated : row)),
      }));
    } catch (error) {
      toast.error(apiError(error, 'Could not save the check-in'));
    } finally {
      setCheckingId(null);
    }
  };

  const downloadAttendees = async (event) => {
    try {
      const res = await adminApi.exportEventCsv(event.id);
      const url = URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `event-${event.slug}-registrations.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(apiError(error, 'Could not export the attendee list'));
    }
  };

  const visible = useMemo(
    () =>
      events.filter((event) => {
        if (statusFilter && event.status !== statusFilter) return false;
        if (!search.trim()) return true;
        return event.title.toLowerCase().includes(search.trim().toLowerCase());
      }),
    [events, statusFilter, search]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search events…"
            className="h-10 w-56 rounded-xl border border-white/10 bg-ink-900/80 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-400 focus:outline-none"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
          >
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <Button icon={CalendarPlus} onClick={openCreate}>
          New event
        </Button>
      </div>

      {loading ? (
        <PageLoader label="Loading events…" />
      ) : visible.length === 0 ? (
        <EmptyState title="No events found" message="Create your first event to populate the public calendar." />
      ) : (
        <div className="panel overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th className="hidden sm:table-cell">Starts</th>
                  <th className="hidden md:table-cell">Seats</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        {event.is_featured && <Star size={13} className="text-amber-300" />}
                        <div>
                          <p className="font-medium text-slate-200">{event.title}</p>
                          <p className="text-[11px] text-slate-500">{event.venue || 'Venue TBA'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="capitalize text-slate-400">{event.category}</td>
                    <td className="hidden text-slate-400 sm:table-cell">{formatDateTime(event.start_at)}</td>
                    <td className="hidden text-slate-400 md:table-cell">
                      {event.registration_count || 0}
                      {event.capacity ? ` / ${event.capacity}` : ''}
                    </td>
                    <td>
                      <Badge tone={event.status === 'published' ? 'lime' : event.status === 'draft' ? 'amber' : 'slate'}>
                        {event.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => toggleHidden(event)}
                          className={
                            event.status === 'published'
                              ? 'rounded-lg p-1.5 text-brand-300 hover:bg-brand-500/10'
                              : 'rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-brand-200'
                          }
                          aria-label={event.status === 'published' ? 'Hide from the site' : 'Show on the site'}
                          title={event.status === 'published' ? 'Hide from the site' : 'Show on the site'}
                        >
                          {event.status === 'published' ? <Eye size={15} /> : <EyeOff size={15} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFeatured(event)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-amber-300"
                          aria-label="Toggle featured"
                        >
                          <Star size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openAttendees(event)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-brand-200"
                          aria-label="View attendees"
                          title="View attendees"
                        >
                          <Users size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(event)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-white/[0.06] hover:text-brand-200"
                          aria-label="Edit event"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(event)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                          aria-label="Delete event"
                        >
                          <Trash2 size={15} />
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit event' : 'Create event'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="event-form" loading={saving}>
              {editing ? 'Save changes' : 'Create event'}
            </Button>
          </>
        }
      >
        <form id="event-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Title" placeholder="React & Tailwind Bootcamp" {...register('title')} error={errors.title?.message} />
          <Input label="Summary" placeholder="One line for the card" {...register('summary')} error={errors.summary?.message} />
          <Input as="textarea" rows={4} label="Description" placeholder="Full details shown on the event page" {...register('description')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Category"
              as="select"
              options={EVENT_CATEGORIES}
              {...register('category')}
              error={errors.category?.message}
            />
            <Input label="Mode" as="select" options={EVENT_MODES} {...register('mode')} error={errors.mode?.message} />
            <Input label="Starts at" type="datetime-local" {...register('start_at')} error={errors.start_at?.message} />
            <Input label="Ends at" type="datetime-local" {...register('end_at')} error={errors.end_at?.message} />
            <Input label="Venue" placeholder="Kasturi College Lab 2" {...register('venue')} />
            <Input label="Capacity" type="number" placeholder="60" {...register('capacity')} error={errors.capacity?.message} />
            <Input label="Registration URL" placeholder="https://forms.gle/…" {...register('registration_url')} error={errors.registration_url?.message} />
            <Input label="Status" as="select" options={[
              { value: 'draft', label: 'Draft' },
              { value: 'published', label: 'Published' },
              { value: 'archived', label: 'Archived' },
            ]} {...register('status')} error={errors.status?.message} />
          </div>
          <Input label="Tags" placeholder="React, Frontend, Beginner-friendly" hint="Comma separated" {...register('tags')} />
          <label className="flex items-center gap-2 text-[13px] text-slate-300">
            <input type="checkbox" className="h-4 w-4 accent-brand-500" {...register('is_featured')} />
            Feature this event on the homepage
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(attendees)}
        onClose={() => setAttendees(null)}
        title={attendees ? `Attendees — ${attendees.event.title}` : 'Attendees'}
        description={
          attendees
            ? `${attendees.registrations.length} registered${attendees.event.capacity ? ` of ${attendees.event.capacity} seats` : ''}`
            : ''
        }
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAttendees(null)}>
              Close
            </Button>
            <Button
              variant="secondary"
              icon={Download}
              onClick={() => attendees && downloadAttendees(attendees.event)}
            >
              Export CSV
            </Button>
          </>
        }
      >
        {attendeeLoading ? (
          <PageLoader label="Loading attendees…" compact />
        ) : attendees?.registrations.length ? (
          <div className="max-h-[420px] overflow-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th className="hidden sm:table-cell">College</th>
                  <th className="text-right">Check-in</th>
                </tr>
              </thead>
              <tbody>
                {attendees.registrations.map((registration) => (
                  <tr key={registration.id}>
                    <td className="text-slate-200">{registration.name}</td>
                    <td className="text-slate-400">{registration.email}</td>
                    <td className="hidden text-slate-500 sm:table-cell">{registration.college || '—'}</td>
                    <td className="text-right">
                      <Button
                        size="sm"
                        variant={registration.checked_in_at ? 'primary' : 'secondary'}
                        icon={CheckCircle2}
                        loading={checkingId === registration.id}
                        onClick={() => toggleCheckIn(registration)}
                      >
                        {registration.checked_in_at ? 'Checked in' : 'Check in'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No registrations yet"
            message="Students who register on the event page appear here."
          />
        )}
      </Modal>
    </div>
  );
}
