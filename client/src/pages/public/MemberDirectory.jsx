import { Users, Search, MapPin, Mail, GraduationCap } from 'lucide-react';
import { useState, useEffect } from 'react';
import api, { apiError, fieldErrors } from '../../services/api';
import { useMeta } from '../../hooks/useMeta';

export default function MemberDirectory() {
  useMeta({ title: 'Member Directory', description: 'KITC \u2014 Member directory of Kasturi IT Club participants.' });

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/community/members')
      .then(({ data }) => setMembers(data.data.members || []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = members.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    (m.college || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400">
          <Users size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Member Directory</h1>
          <p className="text-sm text-slate-400">KITC community members</p>
        </div>
      </div>

      <div className="mt-6 relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search by name or college..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-slate-900/60 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-lime-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="mt-8 text-center text-slate-400">Loading members...</div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 text-center text-slate-400">
          <p>No members found.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => (
            <div key={member.id} className="panel p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-400">
                  <GraduationCap size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-medium text-white truncate">{member.name}</h3>
                  <p className="text-xs text-slate-400 truncate">{member.college}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>{member.role}</span>
                <span>Joined {new Date(member.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}