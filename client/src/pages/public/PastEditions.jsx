import { Trophy, Calendar, Users, Star, Award, Medal } from 'lucide-react';
import { useMeta } from '../../hooks/useMeta';

const editions = [
  {
    year: '2024',
    theme: 'AI for Social Good',
    winner: 'Team NeuralNepal',
    runnerUp: 'Team CodeCraft',
    participants: 120,
    teams: 32,
    projects: 28,
    highlights: [
      'First international participation (2 teams from India)',
      'Winner built AI-assisted disaster response platform',
      'Guest judge panel of 5 industry leaders',
    ],
  },
  {
    year: '2023',
    theme: 'Sustainable Tech',
    winner: 'Team EcoByte',
    runnerUp: 'Team GreenHack',
    participants: 95,
    teams: 26,
    projects: 22,
    highlights: [
      'First ever KITC HackFest',
      'Winner created IoT-based smart irrigation system',
      'Local government partnership announced',
    ],
  },
];

const hallOfFame = [
  { year: '2024', place: '1st', team: 'Team NeuralNepal', project: 'AI Disaster Response', members: 'Asha, Roshan, Pratik' },
  { year: '2024', place: '2nd', team: 'Team CodeCraft', project: 'EduTech Platform', members: 'Sita, Bijay, Laxmi' },
  { year: '2024', place: '3rd', team: 'Team Innovators', project: 'Health Tracker', members: 'Ramesh, Gita, Santosh' },
  { year: '2023', place: '1st', team: 'Team EcoByte', project: 'Smart Irrigation IoT', members: 'Bibek, Anjana, Sujan' },
  { year: '2023', place: '2nd', team: 'Team GreenHack', project: 'Waste Management App', members: 'Pooja, Alok, Mina' },
];

export default function PastEditions() {
  useMeta({ title: 'Past Editions', description: 'KITC HackFest \u2014 Hall of Fame and past edition winners.' });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">
          <Trophy size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Past Editions &amp; Hall of Fame</h1>
          <p className="text-sm text-slate-400">Kasturi IT Club \u2014 HackFest</p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Editions</h2>
        <div className="space-y-4">
          {editions.map((e) => (
            <div key={e.year} className="panel p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">{e.year}</h3>
                  <p className="text-sm text-amber-400">{e.theme}</p>
                </div>
                <div className="text-right text-xs text-slate-400">
                  <p>{e.participants} participants</p>
                  <p>{e.teams} teams \u2022 {e.projects} projects</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Award size={16} className="text-amber-400" />
                <span className="text-sm text-white">Winner: <strong>{e.winner}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Medal size={16} className="text-slate-400" />
                <span className="text-sm text-slate-400">Runner-up: {e.runnerUp}</span>
              </div>
              <ul className="mt-3 list-disc list-inside text-xs text-slate-400 space-y-1">
                {e.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Hall of Fame</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-slate-400">
                <th className="py-2 pr-4">Year</th>
                <th className="py-2 pr-4">Place</th>
                <th className="py-2 pr-4">Team</th>
                <th className="py-2 pr-4">Project</th>
                <th className="py-2 pr-4">Members</th>
              </tr>
            </thead>
            <tbody>
              {hallOfFame.map((h, i) => (
                <tr key={i} className="border-b border-white/5 text-white">
                  <td className="py-2 pr-4">{h.year}</td>
                  <td className="py-2 pr-4">
                    <span className={h.place === '1st' ? 'text-amber-400' : h.place === '2nd' ? 'text-slate-300' : 'text-slate-500'}>
                      {h.place}
                    </span>
                  </td>
                  <td className="py-2 pr-4">{h.team}</td>
                  <td className="py-2 pr-4 text-slate-400">{h.project}</td>
                  <td className="py-2 pr-4 text-slate-400">{h.members}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}