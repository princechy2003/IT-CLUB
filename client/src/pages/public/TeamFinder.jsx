import { Users, Search, MapPin, Calendar, ChevronRight, Mail, UserPlus } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useMeta } from '../../hooks/useMeta';
import api, { apiError, fieldErrors } from '../../services/api';

export default function TeamFinder() {
  useMeta({ title: 'Team Finder', description: 'KITC HackFest 2025 \u2014 Find teams looking for members.' });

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
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.track.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
          <Users size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Team Finder</h1>
          <p className="text-sm text-slate-400">Find teams looking for members \u2014 join a team and start building</p>
        </div>
      </div>

      <div className="mt-6 relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Search by team name or track..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-slate-900/60 py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="mt-8 text-center text-slate-400">Loading teams...</div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 text-center text-slate-400">
          <p>No teams found. Try a different search or check back later.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((team) => (
            <div key={team.id} className="panel p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display font-semibold text-white">{team.name}</h3>
                  <p className="mt-1 text-sm text-cyan-400">{team.track}</p>
                </div>
                <span className="rounded-full bg-lime-400/10 px-2.5 py-1 text-xs font-semibold text-lime-400">
                  {team.member_count}/{team.max_team_size} members
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <Calendar size={12} />
                <span>{team.hackathon_name}</span>
              </div>
              <div className="mt-4 flex gap-2">
                <a
                  href={`mailto:kitc@kasturicollege.com?subject=Join team: ${team.name}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-cyan-400 transition"
                >
                  <Mail size={12} /> Contact Team
                </a>
                <span className="text-xs text-slate-500 self-center">
                  Invite code: <span className="font-mono text-slate-300">{team.invite_code}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <p className="text-sm text-slate-400">
          Have a team and need more members?{' '}
          <a href="/register" className="text-cyan-400 hover:underline">Register your team</a> and share your invite code.
        </p>
      </div>
    </div>
  );
}