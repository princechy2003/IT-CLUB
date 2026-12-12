import { useState } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { useToast } from '../ui/Toast';
import eventApi from '../../services/eventApi';
import { apiError } from '../../services/api';

/**
 * In-app seat booking. Before this, workshop registration was an external
 * form link, so attendee lists and seat limits lived outside the club site.
 */
export default function EventRegistrationForm({ event }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', college: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const seatsLeft = event.seats_left;
  const full = seatsLeft !== null && seatsLeft !== undefined && seatsLeft <= 0;

  const set = (key) => (changeEvent) =>
    setForm((prev) => ({ ...prev, [key]: changeEvent.target.value }));

  const submit = async (submitEvent) => {
    submitEvent.preventDefault();
    setBusy(true);
    try {
      await eventApi.register(event.slug, form);
      setDone(true);
      toast.success('You are registered — check your email for the confirmation.');
    } catch (error) {
      toast.error(apiError(error, 'Could not save your registration'));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="mt-6 rounded-xl border border-lime-400/25 bg-lime-400/[0.06] p-4 text-center">
        <CheckCircle2 size={22} className="mx-auto text-lime-300" />
        <p className="mt-2 text-sm font-semibold text-white">Your seat is booked</p>
        <p className="mt-1 text-[12px] text-slate-400">
          A confirmation email is on its way. Reply to it if you cannot attend.
        </p>
      </div>
    );
  }

  if (full) {
    return (
      <div className="mt-6 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-4 text-center">
        <p className="text-sm font-semibold text-white">This event is full</p>
        <p className="mt-1 text-[12px] text-slate-400">
          Email the club to join the waiting list.
        </p>
        <Button href="mailto:kitc@kasturicollege.com" variant="secondary" size="sm" className="mt-3">
          Join the waiting list
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 border-t border-white/10 pt-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-white">Reserve your seat</h3>
        {seatsLeft !== null && seatsLeft !== undefined && (
          <span className="text-[11px] text-slate-500">{seatsLeft} seats left</span>
        )}
      </div>
      <Input label="Your name" value={form.name} onChange={set('name')} required />
      <Input label="Email" type="email" value={form.email} onChange={set('email')} required />
      <Input label="Phone (optional)" value={form.phone} onChange={set('phone')} />
      <Input label="College (optional)" value={form.college} onChange={set('college')} />
      <Button type="submit" className="w-full" loading={busy} icon={UserPlus}>
        Register for this event
      </Button>
      <p className="text-center text-[11px] text-slate-500">
        We use your details only for this event.
      </p>
    </form>
  );
}
