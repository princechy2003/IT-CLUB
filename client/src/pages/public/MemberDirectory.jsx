import { Users, Search, GraduationCap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useMeta } from '../../hooks/useMeta';
import api from '../../services/api';
import { CardGridSkeleton } from '../../components/ui/Feedback';

export default function MemberDirectory() {
  useMeta({ title: 'Member Directory', description: 'KITC — Member directory of participants.' });

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/community/members')
      .then(({ data }) => setMembers(data.data.members || []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = members.filter(
    (m) =>
      (m.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (m.college || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300">
          <GraduationCap size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Member Directory</h1>
          <p className="text-sm text-slate-400">KITC community members</p>
        </div>
      </div>

      <div className="relative mt-6">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
        <input
          type="text"
          placeholder="Search by name or college..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search members"
          className="h-11 w-full rounded-xl border border-white/10 bg-ink-900/80 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 transition hover:border-white/20 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
        />
      </div>

      {loading ? (
        <CardGridSkeleton className="mt-6" count={6} lines={2} />
      ) : filtered.length === 0 ? (
        <div className="mt-8 text-center text-slate-400">
          <p className="font-medium text-slate-300">No members in the directory yet.</p>
          <p className="mt-1 text-sm text-slate-500">
            Members appear here after they turn on directory visibility in their dashboard.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => (
            <div key={m.id} className="panel p-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/10 text-brand-300">
                  <GraduationCap size={14} />
                </span>
                <span className="font-medium text-white">{m.name}</span>
              </div>
              {m.college && (
                <div className="mt-1 text-xs text-slate-400">{m.college}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
