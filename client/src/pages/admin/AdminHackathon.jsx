import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import HackathonForm from '../../components/admin/HackathonForm';
import ImageField from '../../components/admin/ImageField';
import { ErrorState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import hackApi from '../../services/hackApi';
import { apiError } from '../../services/api';
import { formatDate } from '../../utils/formatters';

export default function AdminHackathon() {
  const toast = useToast();
  const [hackathons, setHackathons] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await hackApi.listAll();
      const list = res.data.hackathons || [];
      setHackathons(list);
      setSelectedId((prev) => prev || list[0]?.id || null);
    } catch (err) {
      setError(apiError(err, 'Could not load hackathons'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selected = hackathons.find((item) => item.id === selectedId) || null;

  const save = async (values) => {
    setSaving(true);
    try {
      if (creating) {
        const res = await hackApi.create(values);
        toast.success('Hackathon created');
        setCreating(false);
        await load();
        setSelectedId(res.data.hackathon.id);
      } else if (selected) {
        const res = await hackApi.update(selected.id, values);
        setHackathons((list) => list.map((item) => (item.id === selected.id ? res.data.hackathon : item)));
        toast.success('Hackathon saved');
      }
    } catch (err) {
      toast.error(apiError(err, 'Could not save the hackathon'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!selected) return;
    if (!window.confirm(`Delete "${selected.name}"? Teams, submissions and scores for this edition will be removed too.`)) return;
    try {
      await hackApi.remove(selected.id);
      toast.success('Hackathon deleted');
      setSelectedId(null);
      setHackathons((list) => list.filter((item) => item.id !== selected.id));
    } catch (err) {
      toast.error(apiError(err, 'Could not delete the hackathon'));
    }
  };

  const setHeroLink = async (url) => {
    if (!selected) return;
    try {
      const res = await hackApi.update(selected.id, { hero_url: url });
      setHackathons((list) => list.map((item) => (item.id === selected.id ? res.data.hackathon : item)));
      toast.success(url ? 'Hero image updated' : 'Hero image removed');
    } catch (err) {
      toast.error(apiError(err, 'Could not save the image link'));
    }
  };

  const uploadHero = async (file) => {
    if (!file || !selected) return;
    setUploading(true);
    try {
      const res = await hackApi.uploadHero(file);
      await hackApi.update(selected.id, { hero_url: res.data.url });
      setHackathons((list) => list.map((item) => (item.id === selected.id ? { ...item, hero_url: res.data.url } : item)));
      toast.success('Hero image updated');
    } catch (err) {
      toast.error(apiError(err, 'Could not upload the image'));
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <PageLoader label="Loading hackathons…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="edition" className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Edition
          </label>
          <select
            id="edition"
            value={creating ? 'new' : selectedId || ''}
            onChange={(event) => {
              if (event.target.value === 'new') {
                setCreating(true);
                setSelectedId(null);
              } else {
                setCreating(false);
                setSelectedId(Number(event.target.value));
              }
            }}
            className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
          >
            {hackathons.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} {item.edition ? `· ${item.edition}` : ''} ({item.status})
              </option>
            ))}
            <option value="new">+ New edition…</option>
          </select>
          {selected && (
            <>
              <Badge tone={selected.status === 'live' ? 'lime' : selected.status === 'draft' ? 'amber' : 'slate'}>
                {selected.status}
              </Badge>
              <span className="text-[11px] text-slate-500">
                {formatDate(selected.start_at)} · {selected.venue || 'no venue'}
              </span>
            </>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {selected && (
            <>
              <Button variant="danger" size="sm" icon={Trash2} onClick={remove}>
                Delete
              </Button>
            </>
          )}
          <Button
            size="sm"
            variant="secondary"
            icon={Plus}
            onClick={() => {
              setCreating(true);
              setSelectedId(null);
            }}
          >
            New
          </Button>
        </div>
      </div>

      {selected && !creating && (
        <div className="panel p-4">
          <h2 className="font-display text-sm font-semibold text-white">Hero image</h2>
          <ImageField
            label="Hero image"
            value={selected.hero_url || ''}
            onChange={setHeroLink}
            onUpload={uploadHero}
            uploading={uploading}
            hint="Shown at the top of the hackathon page. Open the image online, copy its address, and paste it here."
          />
        </div>
      )}

      {creating ? (
        <div className="panel p-6">
          <h2 className="mb-5 font-display text-lg font-semibold text-white">Create a new edition</h2>
          <HackathonForm key="new" mode="create" hackathon={null} saving={saving} onSubmit={save} />
        </div>
      ) : selected ? (
        <div className="panel p-6">
          <HackathonForm key={selected.id} hackathon={selected} saving={saving} onSubmit={save} />
        </div>
      ) : (
        <div className="panel p-10 text-center">
          <p className="text-sm text-slate-400">No hackathon exists yet. Create the first edition to open the site.</p>
          <Button className="mt-4" icon={Plus} onClick={() => setCreating(true)}>
            Create hackathon
          </Button>
        </div>
      )}
    </div>
  );
}
