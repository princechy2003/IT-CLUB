import { useEffect, useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  FolderKanban,
  Layers,
  Plus,
  Save,
  Trash2,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import ImageField from '../../components/admin/ImageField';
import Input from '../../components/ui/Input';
import { PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { WING_LOGOS, wingLogoKey, isVisible } from '../../utils/constants';
import cn from '../../utils/cn';

// Each list lives in the settings JSON blob. `visible: false` keeps an item out
// of the public site without deleting it.
const SECTIONS = [
  {
    key: 'moments',
    label: 'Moments gallery',
    icon: Camera,
    hint: 'Photos in the “Moments from the club” section of the home page.',
    titleField: 'title',
    subtitleField: 'date',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'caption', label: 'Caption' },
      { key: 'date', label: 'Date label', placeholder: 'Nov 2025' },
    ],
    image: { key: 'image_url', label: 'Photo' },
    empty: { title: '', caption: '', image_url: '', date: '', visible: true },
  },
  {
    key: 'achievers',
    label: 'Student achievers',
    icon: Trophy,
    hint: 'The spotlight on the home page and the “Students who make the club worth joining” cards.',
    titleField: 'name',
    subtitleField: 'program',
    fields: [
      { key: 'name', label: 'Student name' },
      { key: 'program', label: 'Program / class' },
      { key: 'year', label: 'Year', placeholder: '2025' },
      { key: 'achievement', label: 'Achievement' },
    ],
    image: { key: 'photo_url', label: 'Photo' },
    empty: { name: '', program: '', achievement: '', year: '', photo_url: '', visible: true },
  },
  {
    key: 'team',
    label: 'Team members',
    icon: Users,
    hint: 'The organising team shown on the team page.',
    titleField: 'name',
    subtitleField: 'role',
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'role', label: 'Role', placeholder: 'President' },
      { key: 'department', label: 'Programme', placeholder: 'BSc CSIT · 4th semester' },
      { key: 'bio', label: 'One-line bio' },
      { key: 'instagram', label: 'Instagram URL' },
      { key: 'github', label: 'GitHub URL' },
      { key: 'linkedin', label: 'LinkedIn URL' },
    ],
    image: { key: 'photo_url', label: 'Photo' },
    empty: {
      name: '',
      role: '',
      department: '',
      bio: '',
      photo_url: '',
      instagram: '',
      github: '',
      linkedin: '',
      visible: true,
    },
  },
  {
    key: 'projects',
    label: 'Projects',
    icon: FolderKanban,
    hint: 'Shown on the projects page and in the “Built at KITC” strip on the home page.',
    titleField: 'title',
    subtitleField: 'team',
    commaFields: ['stack'],
    fields: [
      { key: 'title', label: 'Project title' },
      { key: 'team', label: 'Built by', placeholder: 'Team ByteForge' },
      { key: 'year', label: 'Year', placeholder: '2025' },
      { key: 'stack', label: 'Tech stack', hint: 'Comma separated: React, Node.js, MySQL' },
      { key: 'demo_url', label: 'Live demo URL' },
      { key: 'repo_url', label: 'Code / repo URL' },
      { key: 'summary', label: 'Summary' },
      { key: 'description', label: 'Long description', as: 'textarea', rows: 2 },
    ],
    image: { key: 'cover_url', label: 'Cover' },
    empty: {
      title: '',
      summary: '',
      description: '',
      team: '',
      year: '',
      stack: '',
      repo_url: '',
      demo_url: '',
      cover_url: '',
      visible: true,
    },
  },
  {
    key: 'packages',
    label: 'Sponsor packages',
    icon: Wallet,
    hint: 'The price cards on the sponsor packages page.',
    titleField: 'tier',
    subtitleField: 'price',
    commaFields: ['benefits'],
    fields: [
      { key: 'tier', label: 'Package name', placeholder: 'Gold Sponsor' },
      { key: 'price', label: 'Price', placeholder: '₹1,00,000' },
      { key: 'deadline', label: 'Deadline', placeholder: 'Confirm 14 days before the event' },
      { key: 'contact', label: 'Contact', placeholder: 'sponsors@kasturicollege.com' },
      { key: 'note', label: 'Note', as: 'textarea', rows: 2 },
      {
        key: 'benefits',
        label: 'Benefits',
        as: 'textarea',
        rows: 4,
        hint: 'One benefit per line',
      },
    ],
    image: null,
    empty: { tier: '', price: '', deadline: '', contact: '', note: '', benefits: '', visible: true },
  },
  {
    key: 'wings',
    label: 'Event wings',
    icon: Layers,
    hint: 'The event cards directly under the hero on the home page (Hackfest, Design Jam, …).',
    titleField: 'name',
    subtitleField: 'label',
    fields: [
      { key: 'name', label: 'Event name' },
      { key: 'label', label: 'Label', placeholder: 'Flagship hackathon' },
      {
        key: 'tone',
        label: 'Colour',
        as: 'select',
        options: [
          { value: 'green', label: 'Green' },
          { value: 'navy', label: 'Navy' },
          { value: 'coral', label: 'Coral' },
          { value: 'crimson', label: 'Crimson (red)' },
          { value: 'violet', label: 'Violet' },
          { value: 'amber', label: 'Amber' },
        ],
      },
      {
        key: 'logo',
        label: 'Logo mark',
        as: 'select',
        options: Object.entries(WING_LOGOS).map(([value, mark]) => ({ value, label: mark.label })),
      },
      { key: 'href', label: 'Link', placeholder: '/hackfest or /events' },
      { key: 'description', label: 'Description', as: 'textarea', rows: 2 },
    ],
    image: { key: 'image_url', label: 'Image' },
    empty: {
      name: '',
      label: '',
      description: '',
      href: '/events',
      tone: 'green',
      logo: 'forest',
      image_url: '',
      visible: true,
    },
  },
];

// The API stores comma lists as arrays; the form edits them as text.
const toForm = (settings) => {
  const next = { ...settings };
  SECTIONS.forEach((section) => {
    next[section.key] = (settings[section.key] || []).map((item) => {
      const entry = { ...item };
      (section.commaFields || []).forEach((key) => {
        entry[key] = Array.isArray(entry[key]) ? entry[key].join(', ') : entry[key] || '';
      });
      if (section.key === 'wings' && entry.logo === undefined) entry.logo = wingLogoKey(entry);
      return entry;
    });
  });
  return next;
};

const toPayload = (form) => {
  const payload = { ...form };
  SECTIONS.forEach((section) => {
    payload[section.key] = (form[section.key] || []).map((entry) => {
      const next = { ...entry };
      (section.commaFields || []).forEach((key) => {
        next[key] =
          typeof next[key] === 'string'
            ? next[key]
                .split(/[,\n]/)
                .map((v) => v.trim())
                .filter(Boolean)
            : next[key] || [];
      });
      return next;
    });
  });
  return payload;
};

export default function AdminContent() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [active, setActive] = useState(SECTIONS[0].key);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showHidden, setShowHidden] = useState(false);

  useEffect(() => {
    adminApi
      .settings()
      .then((res) => setForm(toForm(res.data.settings || {})))
      .catch((error) => toast.error(apiError(error, 'Could not load the site content')))
      .finally(() => setLoading(false));
  }, []);

  const section = SECTIONS.find((item) => item.key === active);

  const setItem = (index, field, value) =>
    setForm((prev) => ({
      ...prev,
      [section.key]: (prev[section.key] || []).map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));

  const addItem = () =>
    setForm((prev) => ({ ...prev, [section.key]: [...(prev[section.key] || []), { ...section.empty }] }));

  const removeItem = (index) =>
    setForm((prev) => ({ ...prev, [section.key]: (prev[section.key] || []).filter((_, i) => i !== index) }));

  const uploadImage = async (index, file) => {
    if (!file || !section.image) return;
    setUploading(true);
    try {
      const res = await adminApi.upload(file, 'site');
      setItem(index, section.image.key, res.data.url);
      toast.success('Image uploaded — remember to save');
    } catch (error) {
      toast.error(apiError(error, 'Could not upload the image'));
    } finally {
      setUploading(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.saveSettings(toPayload(form));
      setForm(toForm(res.data.settings || {}));
      toast.success('Site content saved');
    } catch (error) {
      toast.error(apiError(error, 'Could not save the site content'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <PageLoader label="Loading site content…" />;

  const items = form[section.key] || [];
  const shown = items.map((item, index) => ({ item, index })).filter(({ item }) => isVisible(item));
  const hidden = items.map((item, index) => ({ item, index })).filter(({ item }) => !isVisible(item));

  const renderCard = (item, index) => {
    const onSite = isVisible(item);
    return (
      <div
        key={index}
        className={cn(
          'rounded-xl border p-4',
          onSite ? 'border-brand-500/30 bg-brand-500/[0.04]' : 'border-white/[0.07] bg-white/[0.02]'
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-slate-200">
              {item[section.titleField] || 'Untitled'}
            </p>
            {item[section.subtitleField] && (
              <p className="truncate text-[11px] text-slate-500">{item[section.subtitleField]}</p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setItem(index, 'visible', !onSite)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition',
                onSite
                  ? 'border-brand-500/40 bg-brand-500/12 text-brand-300 hover:bg-brand-500/20'
                  : 'border-slate-700/60 text-slate-400 hover:text-slate-200'
              )}
            >
              {onSite ? <Eye size={12} /> : <EyeOff size={12} />}
              {onSite ? 'On the site' : 'Hidden'}
            </button>
            <button
              type="button"
              onClick={() => removeItem(index)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
              aria-label={`Remove ${item[section.titleField] || 'item'}`}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {section.fields.map((field) => (
            <Input
              key={field.key}
              as={field.as}
              rows={field.rows}
              options={field.options}
              label={field.label}
              hint={field.hint}
              placeholder={field.placeholder}
              containerClassName={field.as === 'textarea' ? 'sm:col-span-2' : ''}
              value={item[field.key] || ''}
              onChange={(event) => setItem(index, field.key, event.target.value)}
            />
          ))}
        </div>

        {section.image && (
          <ImageField
            label={section.image.label}
            value={item[section.image.key] || ''}
            onChange={(value) => setItem(index, section.image.key, value)}
            onUpload={(file) => uploadImage(index, file)}
            uploading={uploading}
          />
        )}
      </div>
    );
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="font-display text-base font-semibold text-white">Site content</h2>
          <p className="mt-0.5 text-[12px] text-slate-500">
            Items you mark “On the site” appear first. Hidden items stay saved but do not show on the site.
          </p>
        </div>
        <Button type="submit" loading={saving} icon={Save}>
          Save changes
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((item) => {
          const Icon = item.icon;
          const count = (form[item.key] || []).filter(isVisible).length;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setActive(item.key);
                setShowHidden(false);
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[13px] font-medium transition',
                active === item.key
                  ? 'border-brand-500/40 bg-brand-500/12 text-brand-300'
                  : 'border-white/10 text-slate-400 hover:text-slate-100'
              )}
            >
              <Icon size={15} />
              {item.label}
              <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <section className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-white">{section.label}</h2>
            <p className="mt-1 text-[12px] text-slate-500">{section.hint}</p>
          </div>
          <Button type="button" variant="secondary" size="sm" icon={Plus} onClick={addItem}>
            Add new
          </Button>
        </div>

        <div className="mt-4 space-y-3">
          {shown.length === 0 && (
            <p className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-[13px] text-slate-500">
              {hidden.length
                ? 'Every item here is hidden. Turn one On the site to show it.'
                : 'Nothing in this section yet. Use Add new to start.'}
            </p>
          )}
          {shown.map(({ item, index }) => renderCard(item, index))}
        </div>

        {hidden.length > 0 && (
          <div className="mt-5 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={() => setShowHidden((prev) => !prev)}
              aria-expanded={showHidden}
              className="flex w-full items-center justify-between gap-2 text-[12px] font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-300"
            >
              <span>
                Not on the site · {hidden.length} {hidden.length === 1 ? 'item' : 'items'}
              </span>
              <Eye size={14} />
            </button>
            {showHidden && (
              <div className="mt-3 space-y-3">
                {hidden.map(({ item, index }) => renderCard(item, index))}
              </div>
            )}
          </div>
        )}
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={saving} icon={Save}>
          Save changes
        </Button>
        <p className="text-[11px] text-slate-500">The public site updates as soon as you save.</p>
      </div>
    </form>
  );
}
