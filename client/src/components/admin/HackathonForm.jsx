import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { EVENT_MODES } from '../../utils/constants';
import { toInputDateTime } from '../../utils/formatters';

const blank = {
  name: '',
  tagline: '',
  description: '',
  theme: '',
  edition: '',
  year: new Date().getFullYear() + 1,
  start_at: '',
  end_at: '',
  registration_opens_at: '',
  registration_deadline: '',
  submission_deadline: '',
  venue: '',
  mode: 'offline',
  hero_url: '',
  prize_pool: '',
  prizes: [],
  timeline: [],
  tracks: [],
  rules: [],
  faqs: [],
  sponsors: [],
  min_team_size: 2,
  max_team_size: 4,
  registration_fee: 0,
  registration_open: true,
  status: 'draft',
  contact_email: '',
  contact_phone: '',
};

const fromHackathon = (hackathon) =>
  hackathon
    ? {
        ...blank,
        ...hackathon,
        year: hackathon.year || blank.year,
        start_at: toInputDateTime(hackathon.start_at),
        end_at: toInputDateTime(hackathon.end_at),
        registration_opens_at: toInputDateTime(hackathon.registration_opens_at),
        registration_deadline: toInputDateTime(hackathon.registration_deadline),
        submission_deadline: toInputDateTime(hackathon.submission_deadline),
        prizes: hackathon.prizes || [],
        timeline: hackathon.timeline || [],
        tracks: hackathon.tracks || [],
        rules: hackathon.rules || [],
        faqs: hackathon.faqs || [],
        sponsors: hackathon.sponsors || [],
      }
    : { ...blank };

function Section({ title, description, children, action }) {
  return (
    <section className="rounded-2xl border border-white/[0.07] bg-ink-900/40 p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">{title}</h3>
          {description && <p className="mt-1 text-[11px] text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function RemoveButton({ onClick, label = 'Remove' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-300"
      aria-label={label}
    >
      <Trash2 size={14} />
    </button>
  );
}

export default function HackathonForm({ hackathon, onSubmit, saving, mode = 'edit' }) {
  const [form, setForm] = useState(() => fromHackathon(hackathon));
  const [error, setError] = useState('');

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updateItem = (listKey, index, field, value) =>
    setForm((prev) => ({
      ...prev,
      [listKey]: prev[listKey].map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));

  const addItem = (listKey, item) => setForm((prev) => ({ ...prev, [listKey]: [...prev[listKey], item] }));
  const removeItem = (listKey, index) =>
    setForm((prev) => ({ ...prev, [listKey]: prev[listKey].filter((_, i) => i !== index) }));

  const submit = (event) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Event name is required');
    if (!form.start_at) return setError('Start date and time is required');
    if (Number(form.max_team_size) < Number(form.min_team_size)) return setError('Maximum team size must be at least the minimum');
    if (form.end_at && new Date(form.end_at) < new Date(form.start_at)) return setError('End date must be after the start date');

    const iso = (value) => (value ? new Date(value).toISOString() : null);

    return onSubmit({
      ...form,
      start_at: iso(form.start_at),
      end_at: iso(form.end_at),
      registration_opens_at: iso(form.registration_opens_at),
      registration_deadline: iso(form.registration_deadline),
      submission_deadline: iso(form.submission_deadline),
      year: form.year ? Number(form.year) : null,
      min_team_size: Number(form.min_team_size),
      max_team_size: Number(form.max_team_size),
      registration_fee: Number(form.registration_fee),
      prizes: form.prizes.map((prize) => ({
        ...prize,
        perks: Array.isArray(prize.perks) ? prize.perks : String(prize.perks || '').split(',').map((p) => p.trim()).filter(Boolean),
      })),
      timeline: form.timeline.map((item) => ({ ...item, date: iso(item.date) })),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Section title="Identity" description="The event name is stored in the database and shown everywhere on the site.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Event name" placeholder="KITC Hackfest" value={form.name} onChange={(e) => set('name', e.target.value)} />
          <Input label="Tagline" placeholder="36 hours. One campus." value={form.tagline || ''} onChange={(e) => set('tagline', e.target.value)} />
          <Input label="Edition" placeholder="3rd Edition" value={form.edition || ''} onChange={(e) => set('edition', e.target.value)} />
          <Input label="Year" type="number" value={form.year || ''} onChange={(e) => set('year', e.target.value)} />
          <Input label="Theme" placeholder="Build for eastern Nepal" value={form.theme || ''} onChange={(e) => set('theme', e.target.value)} />
          <Input
            label="Status"
            as="select"
            value={form.status}
            onChange={(e) => set('status', e.target.value)}
            options={[
              { value: 'draft', label: 'Draft (hidden)' },
              { value: 'live', label: 'Live (public)' },
              { value: 'completed', label: 'Completed' },
            ]}
          />
        </div>
        <Input
          as="textarea"
          rows={5}
          label="Description"
          containerClassName="mt-4"
          value={form.description || ''}
          onChange={(e) => set('description', e.target.value)}
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input label="Venue" value={form.venue || ''} onChange={(e) => set('venue', e.target.value)} />
          <Input
            label="Mode"
            as="select"
            options={EVENT_MODES}
            value={form.mode}
            onChange={(e) => set('mode', e.target.value)}
          />
          <Input label="Contact email" type="email" value={form.contact_email || ''} onChange={(e) => set('contact_email', e.target.value)} />
          <Input label="Contact phone" value={form.contact_phone || ''} onChange={(e) => set('contact_phone', e.target.value)} />
        </div>
      </Section>

      <Section title="Dates & deadlines" description="Stored in UTC, displayed in the visitor's local timezone.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Starts at" type="datetime-local" value={form.start_at || ''} onChange={(e) => set('start_at', e.target.value)} />
          <Input label="Ends at" type="datetime-local" value={form.end_at || ''} onChange={(e) => set('end_at', e.target.value)} />
          <Input label="Registration opens" type="datetime-local" value={form.registration_opens_at || ''} onChange={(e) => set('registration_opens_at', e.target.value)} />
          <Input label="Registration deadline" type="datetime-local" value={form.registration_deadline || ''} onChange={(e) => set('registration_deadline', e.target.value)} />
          <Input label="Submission deadline" type="datetime-local" value={form.submission_deadline || ''} onChange={(e) => set('submission_deadline', e.target.value)} />
          <Input label="Prize pool label" placeholder="NPR 1,50,000" value={form.prize_pool || ''} onChange={(e) => set('prize_pool', e.target.value)} />
        </div>
      </Section>

      <Section title="Teams & registration">
        <div className="grid gap-4 sm:grid-cols-4">
          <Input label="Min team size" type="number" min={1} max={10} value={form.min_team_size} onChange={(e) => set('min_team_size', e.target.value)} />
          <Input label="Max team size" type="number" min={1} max={10} value={form.max_team_size} onChange={(e) => set('max_team_size', e.target.value)} />
          <Input label="Fee per team (NPR)" type="number" min={0} value={form.registration_fee} onChange={(e) => set('registration_fee', e.target.value)} />
          <label className="flex items-center gap-2 self-end pb-3 text-[13px] text-slate-300">
            <input
              type="checkbox"
              className="h-4 w-4 accent-brand-500"
              checked={Boolean(form.registration_open)}
              onChange={(e) => set('registration_open', e.target.checked)}
            />
            Registration open
          </label>
        </div>
      </Section>

      <Section
        title="Prizes"
        description="Shown on the hackfest page and homepage."
        action={
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={() => addItem('prizes', { place: '', title: '', reward: '', perks: [] })}>
            Add prize
          </Button>
        }
      >
        {form.prizes.length === 0 ? (
          <p className="text-[12px] text-slate-500">No prizes yet.</p>
        ) : (
          <div className="space-y-3">
            {form.prizes.map((prize, index) => (
              <div key={index} className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3">
                <div className="grid gap-3 sm:grid-cols-4">
                  <Input label="Place" placeholder="1st Place" value={prize.place} onChange={(e) => updateItem('prizes', index, 'place', e.target.value)} />
                  <Input label="Title" placeholder="Champion" value={prize.title} onChange={(e) => updateItem('prizes', index, 'title', e.target.value)} />
                  <Input label="Reward" placeholder="NPR 75,000" value={prize.reward || ''} onChange={(e) => updateItem('prizes', index, 'reward', e.target.value)} />
                  <Input
                    label="Perks"
                    placeholder="Trophy, Cloud credits"
                    value={Array.isArray(prize.perks) ? prize.perks.join(', ') : prize.perks || ''}
                    onChange={(e) => updateItem('prizes', index, 'perks', e.target.value)}
                  />
                </div>
                <div className="mt-1 flex justify-end">
                  <RemoveButton onClick={() => removeItem('prizes', index)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section
        title="Timeline"
        description="Status: upcoming, active or done."
        action={
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={() => addItem('timeline', { title: '', description: '', date: '', status: 'upcoming' })}>
            Add milestone
          </Button>
        }
      >
        <div className="space-y-3">
          {form.timeline.map((item, index) => (
            <div key={index} className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input label="Title" value={item.title} onChange={(e) => updateItem('timeline', index, 'title', e.target.value)} />
                <Input label="Date" type="datetime-local" value={item.date ? toInputDateTime(item.date) : ''} onChange={(e) => updateItem('timeline', index, 'date', e.target.value)} />
                <Input
                  label="Status"
                  as="select"
                  value={item.status || 'upcoming'}
                  onChange={(e) => updateItem('timeline', index, 'status', e.target.value)}
                  options={[
                    { value: 'upcoming', label: 'Upcoming' },
                    { value: 'active', label: 'Active' },
                    { value: 'done', label: 'Done' },
                  ]}
                />
              </div>
              <div className="mt-3 flex items-end gap-2">
                <Input label="Description" value={item.description || ''} onChange={(e) => updateItem('timeline', index, 'description', e.target.value)} />
                <RemoveButton onClick={() => removeItem('timeline', index)} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Tracks"
        action={
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={() => addItem('tracks', { name: '', description: '' })}>
            Add track
          </Button>
        }
      >
        <div className="space-y-3">
          {form.tracks.map((track, index) => (
            <div key={index} className="flex items-end gap-2 rounded-xl border border-white/[0.07] bg-ink-900/60 p-3">
              <div className="grid flex-1 gap-3 sm:grid-cols-2">
                <Input label="Track name" value={track.name} onChange={(e) => updateItem('tracks', index, 'name', e.target.value)} />
                <Input label="Description" value={track.description || ''} onChange={(e) => updateItem('tracks', index, 'description', e.target.value)} />
              </div>
              <RemoveButton onClick={() => removeItem('tracks', index)} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Rules"
        action={
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={() => addItem('rules', '')}>
            Add rule
          </Button>
        }
      >
        <div className="space-y-2">
          {form.rules.map((rule, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                value={rule}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    rules: prev.rules.map((item, i) => (i === index ? e.target.value : item)),
                  }))
                }
                className="h-10 w-full rounded-xl border border-white/10 bg-ink-900/80 px-3.5 text-sm text-slate-100 focus:border-brand-400 focus:outline-none"
                placeholder="Rule text"
                aria-label={`Rule ${index + 1}`}
              />
              <RemoveButton onClick={() => removeItem('rules', index)} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="FAQs"
        action={
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={() => addItem('faqs', { question: '', answer: '' })}>
            Add FAQ
          </Button>
        }
      >
        <div className="space-y-3">
          {form.faqs.map((faq, index) => (
            <div key={index} className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-3">
              <div className="flex items-end gap-2">
                <Input label="Question" value={faq.question} onChange={(e) => updateItem('faqs', index, 'question', e.target.value)} />
                <RemoveButton onClick={() => removeItem('faqs', index)} />
              </div>
              <Input as="textarea" rows={2} label="Answer" containerClassName="mt-3" value={faq.answer} onChange={(e) => updateItem('faqs', index, 'answer', e.target.value)} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Sponsors"
        action={
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={() => addItem('sponsors', { name: '', tier: 'partner', url: '', logo_url: '' })}>
            Add sponsor
          </Button>
        }
      >
        <div className="space-y-3">
          {form.sponsors.map((sponsor, index) => (
            <div key={index} className="grid items-end gap-3 rounded-xl border border-white/[0.07] bg-ink-900/60 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
              <Input label="Name" value={sponsor.name} onChange={(e) => updateItem('sponsors', index, 'name', e.target.value)} />
              <Input
                label="Tier"
                as="select"
                value={sponsor.tier || 'partner'}
                onChange={(e) => updateItem('sponsors', index, 'tier', e.target.value)}
                options={[
                  { value: 'title', label: 'Title' },
                  { value: 'platinum', label: 'Platinum' },
                  { value: 'gold', label: 'Gold' },
                  { value: 'silver', label: 'Silver' },
                  { value: 'partner', label: 'Partner' },
                ]}
              />
              <Input label="Website" value={sponsor.url || ''} onChange={(e) => updateItem('sponsors', index, 'url', e.target.value)} />
              <RemoveButton onClick={() => removeItem('sponsors', index)} />
            </div>
          ))}
        </div>
      </Section>

      {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-white/[0.07] bg-ink-950/90 py-4 backdrop-blur">
        <Button type="submit" loading={saving}>
          {mode === 'create' ? 'Create hackathon' : 'Save changes'}
        </Button>
        <p className="text-[11px] text-slate-500">Changes are live immediately for visitors when status is “Live”.</p>
      </div>
    </form>
  );
}
