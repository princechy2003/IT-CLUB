import { useEffect, useState } from 'react';
import { ImagePlus, Plus, Save, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';

const socialKeys = ['facebook', 'instagram', 'github', 'linkedin', 'youtube', 'tiktok'];

export default function AdminSettings() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    adminApi
      .settings()
      .then((res) => setForm(res.data.settings))
      .catch((error) => toast.error(apiError(error, 'Could not load settings')))
      .finally(() => setLoading(false));
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setSocial = (key, value) => setForm((prev) => ({ ...prev, socials: { ...(prev.socials || {}), [key]: value } }));

  const setStat = (index, field, value) =>
    setForm((prev) => ({
      ...prev,
      stats: prev.stats.map((stat, i) => (i === index ? { ...stat, [field]: value } : stat)),
    }));

  const addStat = () => setForm((prev) => ({ ...prev, stats: [...(prev.stats || []), { label: '', value: '' }] }));
  const removeStat = (index) => setForm((prev) => ({ ...prev, stats: prev.stats.filter((_, i) => i !== index) }));

  const uploadHero = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.upload(file, 'site');
      set('hero_image', res.data.url);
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
      const res = await adminApi.saveSettings(form);
      setForm(res.data.settings);
      toast.success('Site settings saved');
    } catch (error) {
      toast.error(apiError(error, 'Could not save settings'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <PageLoader label="Loading settings…" />;

  return (
    <form onSubmit={save} className="space-y-5">
      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Club identity</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input label="Club name" value={form.club_name || ''} onChange={(event) => set('club_name', event.target.value)} />
          <Input label="Tagline" value={form.tagline || ''} onChange={(event) => set('tagline', event.target.value)} />
          <Input label="Contact email" type="email" value={form.email || ''} onChange={(event) => set('email', event.target.value)} />
          <Input label="Contact phone" value={form.phone || ''} onChange={(event) => set('phone', event.target.value)} />
        </div>
        <Input
          label="Address"
          containerClassName="mt-4"
          value={form.address || ''}
          onChange={(event) => set('address', event.target.value)}
        />
        <Input
          as="textarea"
          rows={6}
          label="About the club"
          containerClassName="mt-4"
          hint="Shown on the About page. Separate paragraphs with a blank line."
          value={form.about || ''}
          onChange={(event) => set('about', event.target.value)}
        />
        <Input
          as="textarea"
          rows={3}
          label="Mission"
          containerClassName="mt-4"
          value={form.mission || ''}
          onChange={(event) => set('mission', event.target.value)}
        />
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Homepage stats</h2>
        <p className="mt-1 text-[12px] text-slate-500">Short numbers shown on the homepage and about page.</p>
        <div className="mt-4 space-y-3">
          {(form.stats || []).map((stat, index) => (
            <div key={index} className="flex items-end gap-2">
              <Input label="Label" value={stat.label} onChange={(event) => setStat(index, 'label', event.target.value)} />
              <Input label="Value" value={stat.value} onChange={(event) => setStat(index, 'value', event.target.value)} />
              <button
                type="button"
                onClick={() => removeStat(index)}
                className="mb-1 rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                aria-label="Remove stat"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <Button type="button" variant="secondary" size="sm" icon={Plus} className="mt-3" onClick={addStat}>
          Add stat
        </Button>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Social links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {socialKeys.map((key) => (
            <Input
              key={key}
              label={key}
              placeholder={`https://${key}.com/kitc`}
              value={form.socials?.[key] || ''}
              onChange={(event) => setSocial(key, event.target.value)}
            />
          ))}
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Hero image</h2>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-[13px] text-slate-300 hover:bg-white/[0.06]">
            <ImagePlus size={15} /> {uploading ? 'Uploading…' : 'Upload image'}
            <input type="file" accept="image/*" className="sr-only" onChange={(event) => uploadHero(event.target.files?.[0])} disabled={uploading} />
          </label>
          {form.hero_image && (
            <>
              <img src={form.hero_image} alt="Hero preview" className="h-14 rounded-lg border border-white/10 object-cover" />
              <button type="button" onClick={() => set('hero_image', '')} className="text-[12px] text-red-300 hover:underline">
                Remove
              </button>
            </>
          )}
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Club homepage hero</h2>
        <p className="mt-1 text-[12px] text-slate-500">The headline and introduction at the top of the club home page.</p>
        <Input
          label="Headline"
          containerClassName="mt-4"
          placeholder="The student tech community of Kasturi College."
          value={form.hero_title || ''}
          onChange={(event) => set('hero_title', event.target.value)}
        />
        <Input
          as="textarea"
          rows={3}
          label="Introduction"
          containerClassName="mt-4"
          value={form.hero_subtitle || ''}
          onChange={(event) => set('hero_subtitle', event.target.value)}
        />
      </section>

      <p className="text-[12px] text-slate-500">
        Gallery photos, student achievers, team members, projects and event wings moved to{' '}
        <a href="/admin/content" className="text-brand-300 hover:underline">
          Site content
        </a>
        .
      </p>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={saving} icon={Save}>
          Save settings
        </Button>
        <p className="text-[11px] text-slate-500">Affects the public site immediately.</p>
      </div>
    </form>
  );
}
