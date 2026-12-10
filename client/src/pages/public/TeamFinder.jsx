import { Users, Search, Mail } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useMeta } from '../../hooks/useMeta';
import api from '../../services/api';
import { CardGridSkeleton } from '../../components/ui/Feedback';

export default function TeamFinder() {
  useMeta({ title: 'Team Finder', description: 'KITC HackFest 2025 — Find teams looking for members.' });

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/community/team-finder')
      .then(({ data }) => setTeams(data.data.teams || []))
      .catch(() => setTeams([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = teams.filter((t) =>
    (t.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (t.track || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300">
          <Users size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Team Finder</h1>
          <p className="text-sm text-slate-400">Find teams looking for members</p>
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
          placeholder="Search by team name or track..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search teams"
          className="h-11 w-full rounded-xl border border-white/10 bg-ink-900/80 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 transition hover:border-white/20 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
        />
      </div>

      {loading ? (
        <CardGridSkeleton className="mt-6" count={4} columns="sm:grid-cols-2" lines={2} />
      ) : filtered.length === 0 ? (
        <div className="mt-8 text-center text-slate-400">
          <p className="font-medium text-slate-300">No teams are looking for members right now.</p>
          <p className="mt-1 text-sm text-slate-500">Ask your team lead to mark the team as open in the dashboard.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((team) => (
            <div key={team.id} className="panel p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display font-semibold text-white">{team.name}</h3>
                  <p className="mt-1 text-sm text-brand-300">{team.track}</p>
                </div>
                <span className="rounded-full bg-lime-400/10 px-2.5 py-1 text-xs font-semibold text-lime-400">
                  {team.member_count}/{team.max_team_size}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <span>{team.hackathon_name}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <a
                  href={`mailto:kitc@kasturicollege.com?subject=Join team: ${team.name}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-500 px-3 py-1.5 text-xs font-medium text-onbrand transition hover:bg-navy-600 active:bg-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
                >
                  <Mail size={12} /> Contact Team
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
