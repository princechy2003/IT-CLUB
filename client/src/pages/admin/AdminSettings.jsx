import { useEffect, useState } from 'react';
import { ImagePlus, Plus, Save, Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { WING_LOGOS, wingLogoKey } from '../../utils/constants';

const socialKeys = ['facebook', 'instagram', 'github', 'linkedin', 'youtube', 'tiktok'];

// Project `stack` is stored as an array of tech names; the editor shows it as a comma list.
const withStackText = (settings) => ({
  ...settings,
  projects: (settings.projects || []).map((project) => ({
    ...project,
    stack: Array.isArray(project.stack) ? project.stack.join(', ') : project.stack || '',
  })),
});

const toPayload = (settings) => ({
  ...settings,
  projects: (settings.projects || []).map((project) => ({
    ...project,
    stack:
      typeof project.stack === 'string'
        ? project.stack.split(',').map((tech) => tech.trim()).filter(Boolean)
        : project.stack || [],
  })),
});

export default function AdminSettings() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    adminApi
      .settings()
      .then((res) => setForm(withStackText(res.data.settings)))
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

  const setItem = (listKey, index, field, value) =>
    setForm((prev) => ({
      ...prev,
      [listKey]: (prev[listKey] || []).map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));

  const addItem = (listKey, empty) =>
    setForm((prev) => ({ ...prev, [listKey]: [...(prev[listKey] || []), empty] }));

  const removeItem = (listKey, index) =>
    setForm((prev) => ({ ...prev, [listKey]: (prev[listKey] || []).filter((_, i) => i !== index) }));

  const uploadInto = async (listKey, index, field, file) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.upload(file, 'site');
      setItem(listKey, index, field, res.data.url);
      toast.success('Image uploaded — remember to save');
    } catch (error) {
      toast.error(apiError(error, 'Could not upload the image'));
    } finally {
      setUploading(false);
    }
  };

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
      const res = await adminApi.saveSettings(toPayload(form));
      setForm(withStackText(res.data.settings));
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

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Event wings</h2>
        <p className="mt-1 text-[12px] text-slate-500">
          The event cards shown directly under the hero on the club home page (Hackfest, Graphic Design Jam, …).
        </p>
        <div className="mt-4 space-y-4">
          {(form.wings || []).map((wing, index) => (
            <div key={index} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Event name" value={wing.name || ''} onChange={(event) => setItem('wings', index, 'name', event.target.value)} />
                <Input label="Label" placeholder="Flagship hackathon" value={wing.label || ''} onChange={(event) => setItem('wings', index, 'label', event.target.value)} />
                <Input
                  as="select"
                  label="Colour"
                  value={wing.tone || 'green'}
                  onChange={(event) => setItem('wings', index, 'tone', event.target.value)}
                  options={[
                    { value: 'green', label: 'Green' },
                    { value: 'navy', label: 'Navy' },
                    { value: 'coral', label: 'Coral' },
                    { value: 'crimson', label: 'Crimson (red)' },
                    { value: 'violet', label: 'Violet' },
                    { value: 'amber', label: 'Amber' },
                  ]}
                />
                <Input
                  as="select"
                  label="Logo mark"
                  hint="Which version of the club mark this wing uses."
                  value={wingLogoKey(wing)}
                  onChange={(event) => setItem('wings', index, 'logo', event.target.value)}
                  options={Object.entries(WING_LOGOS).map(([value, mark]) => ({ value, label: mark.label }))}
                />
                <Input
                  label="Link"
                  placeholder="/hackfest or /events"
                  value={wing.href || ''}
                  onChange={(event) => setItem('wings', index, 'href', event.target.value)}
                />
              </div>
              <Input
                as="textarea"
                rows={2}
                label="Description"
                containerClassName="mt-3"
                value={wing.description || ''}
                onChange={(event) => setItem('wings', index, 'description', event.target.value)}
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-[13px] text-slate-300 hover:bg-white/[0.06]">
                  <ImagePlus size={15} /> {uploading ? 'Uploading…' : 'Upload image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => uploadInto('wings', index, 'image_url', event.target.files?.[0])}
                    disabled={uploading}
                  />
                </label>
                {wing.image_url && (
                  <>
                    <img src={wing.image_url} alt="" className="h-10 rounded-lg border border-white/10 object-cover" />
                    <button type="button" onClick={() => setItem('wings', index, 'image_url', '')} className="text-[12px] text-red-300 hover:underline">
                      Remove image
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => removeItem('wings', index)}
                  className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                  aria-label="Remove event wing"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={Plus}
          className="mt-3"
          onClick={() =>
            addItem('wings', {
              name: '',
              label: '',
              description: '',
              href: '/events',
              tone: 'green',
              logo: 'forest',
              image_url: '',
            })
          }
        >
          Add event wing
        </Button>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Organising team</h2>
        <p className="mt-1 text-[12px] text-slate-500">
          Shown on the team page — the students and leads who run the club and its events.
        </p>
        <div className="mt-4 space-y-4">
          {(form.team || []).map((member, index) => (
            <div key={index} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Name" value={member.name || ''} onChange={(event) => setItem('team', index, 'name', event.target.value)} />
                <Input label="Role" placeholder="President" value={member.role || ''} onChange={(event) => setItem('team', index, 'role', event.target.value)} />
                <Input label="Programme" placeholder="BSc CSIT · 4th semester" value={member.department || ''} onChange={(event) => setItem('team', index, 'department', event.target.value)} />
                <Input label="One-line bio" value={member.bio || ''} onChange={(event) => setItem('team', index, 'bio', event.target.value)} />
                <Input label="Instagram URL" value={member.instagram || ''} onChange={(event) => setItem('team', index, 'instagram', event.target.value)} />
                <Input label="GitHub URL" value={member.github || ''} onChange={(event) => setItem('team', index, 'github', event.target.value)} />
                <Input label="LinkedIn URL" value={member.linkedin || ''} onChange={(event) => setItem('team', index, 'linkedin', event.target.value)} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-[13px] text-slate-300 hover:bg-white/[0.06]">
                  <ImagePlus size={15} /> {uploading ? 'Uploading…' : 'Upload photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => uploadInto('team', index, 'photo_url', event.target.files?.[0])}
                    disabled={uploading}
                  />
                </label>
                {member.photo_url && (
                  <>
                    <img src={member.photo_url} alt="" className="h-10 w-10 rounded-full border border-white/10 object-cover" />
                    <button type="button" onClick={() => setItem('team', index, 'photo_url', '')} className="text-[12px] text-red-300 hover:underline">
                      Remove photo
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => removeItem('team', index)}
                  className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                  aria-label="Remove team member"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={Plus}
          className="mt-3"
          onClick={() =>
            addItem('team', {
              name: '',
              role: '',
              department: '',
              bio: '',
              photo_url: '',
              instagram: '',
              github: '',
              linkedin: '',
            })
          }
        >
          Add team member
        </Button>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Member projects</h2>
        <p className="mt-1 text-[12px] text-slate-500">
          Shown on the projects page and as the &ldquo;Built at KITC&rdquo; strip on the home page (first three).
        </p>
        <div className="mt-4 space-y-4">
          {(form.projects || []).map((project, index) => (
            <div key={index} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Project title" value={project.title || ''} onChange={(event) => setItem('projects', index, 'title', event.target.value)} />
                <Input label="Built by" placeholder="Team ByteForge" value={project.team || ''} onChange={(event) => setItem('projects', index, 'team', event.target.value)} />
                <Input label="Year" placeholder="2025" value={project.year || ''} onChange={(event) => setItem('projects', index, 'year', event.target.value)} />
                <Input
                  label="Tech stack"
                  hint="Comma separated: React, Node.js, MySQL"
                  value={project.stack || ''}
                  onChange={(event) => setItem('projects', index, 'stack', event.target.value)}
                />
                <Input label="Live demo URL" value={project.demo_url || ''} onChange={(event) => setItem('projects', index, 'demo_url', event.target.value)} />
                <Input label="Code / repo URL" value={project.repo_url || ''} onChange={(event) => setItem('projects', index, 'repo_url', event.target.value)} />
              </div>
              <Input
                label="Summary"
                containerClassName="mt-3"
                value={project.summary || ''}
                onChange={(event) => setItem('projects', index, 'summary', event.target.value)}
              />
              <Input
                as="textarea"
                rows={2}
                label="Long description"
                containerClassName="mt-3"
                value={project.description || ''}
                onChange={(event) => setItem('projects', index, 'description', event.target.value)}
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-[13px] text-slate-300 hover:bg-white/[0.06]">
                  <ImagePlus size={15} /> {uploading ? 'Uploading…' : 'Upload cover'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => uploadInto('projects', index, 'cover_url', event.target.files?.[0])}
                    disabled={uploading}
                  />
                </label>
                {project.cover_url && (
                  <>
                    <img src={project.cover_url} alt="" className="h-10 rounded-lg border border-white/10 object-cover" />
                    <button type="button" onClick={() => setItem('projects', index, 'cover_url', '')} className="text-[12px] text-red-300 hover:underline">
                      Remove cover
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => removeItem('projects', index)}
                  className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                  aria-label="Remove project"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={Plus}
          className="mt-3"
          onClick={() =>
            addItem('projects', {
              title: '',
              summary: '',
              description: '',
              team: '',
              year: '',
              stack: '',
              repo_url: '',
              demo_url: '',
              cover_url: '',
            })
          }
        >
          Add project
        </Button>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Student achievers</h2>
        <p className="mt-1 text-[12px] text-slate-500">
          Shown in the hero spotlight and the &ldquo;Students who make the club worth joining&rdquo; section on the club home page.
        </p>
        <div className="mt-4 space-y-4">
          {(form.achievers || []).map((achiever, index) => (
            <div key={index} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input label="Student name" value={achiever.name || ''} onChange={(event) => setItem('achievers', index, 'name', event.target.value)} />
                <Input label="Program / class" value={achiever.program || ''} onChange={(event) => setItem('achievers', index, 'program', event.target.value)} />
                <Input label="Year" value={achiever.year || ''} onChange={(event) => setItem('achievers', index, 'year', event.target.value)} />
                <Input label="Achievement" value={achiever.achievement || ''} onChange={(event) => setItem('achievers', index, 'achievement', event.target.value)} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-[13px] text-slate-300 hover:bg-white/[0.06]">
                  <ImagePlus size={15} /> {uploading ? 'Uploading…' : 'Upload photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => uploadInto('achievers', index, 'photo_url', event.target.files?.[0])}
                    disabled={uploading}
                  />
                </label>
                {achiever.photo_url && (
                  <>
                    <img src={achiever.photo_url} alt="" className="h-10 w-10 rounded-full border border-white/10 object-cover" />
                    <button type="button" onClick={() => setItem('achievers', index, 'photo_url', '')} className="text-[12px] text-red-300 hover:underline">
                      Remove photo
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => removeItem('achievers', index)}
                  className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                  aria-label="Remove achiever"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={Plus}
          className="mt-3"
          onClick={() => addItem('achievers', { name: '', program: '', achievement: '', year: '', photo_url: '' })}
        >
          Add student
        </Button>
      </section>

      <section className="panel p-6">
        <h2 className="font-display text-base font-semibold text-white">Moments gallery</h2>
        <p className="mt-1 text-[12px] text-slate-500">Photos and captions for the &ldquo;Life at KITC&rdquo; section.</p>
        <div className="mt-4 space-y-4">
          {(form.moments || []).map((moment, index) => (
            <div key={index} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Input label="Title" value={moment.title || ''} onChange={(event) => setItem('moments', index, 'title', event.target.value)} />
                <Input label="Caption" value={moment.caption || ''} onChange={(event) => setItem('moments', index, 'caption', event.target.value)} />
                <Input label="Date label" placeholder="Nov 2025" value={moment.date || ''} onChange={(event) => setItem('moments', index, 'date', event.target.value)} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-[13px] text-slate-300 hover:bg-white/[0.06]">
                  <ImagePlus size={15} /> {uploading ? 'Uploading…' : 'Upload image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => uploadInto('moments', index, 'image_url', event.target.files?.[0])}
                    disabled={uploading}
                  />
                </label>
                {moment.image_url && (
                  <>
                    <img src={moment.image_url} alt="" className="h-10 rounded-lg border border-white/10 object-cover" />
                    <button type="button" onClick={() => setItem('moments', index, 'image_url', '')} className="text-[12px] text-red-300 hover:underline">
                      Remove image
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => removeItem('moments', index)}
                  className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-300"
                  aria-label="Remove moment"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={Plus}
          className="mt-3"
          onClick={() => addItem('moments', { title: '', caption: '', image_url: '', date: '' })}
        >
          Add moment
        </Button>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={saving} icon={Save}>
          Save settings
        </Button>
        <p className="text-[11px] text-slate-500">Affects the public site immediately.</p>
      </div>
    </form>
  );
}
