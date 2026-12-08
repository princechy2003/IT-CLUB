import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import hackApi from '../../services/hackApi';
import { apiError } from '../../services/api';
import { formatScore } from '../../utils/formatters';

export default function AdminLeaderboard() {
  const toast = useToast();
  const [hackathons, setHackathons] = useState([]);
  const [selected, setSelected] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async (hackathonId) => {
    setLoading(true);
    try {
      const [listRes, boardRes] = await Promise.all([
        hackApi.listAll(),
        hackApi.leaderboard(hackathonId ? { hackathon_id: hackathonId } : {}),
      ]);
      setHackathons(listRes.data.hackathons || []);
      setData(boardRes.data);
      if (!hackathonId && boardRes.data.hackathon?.id) setSelected(String(boardRes.data.hackathon.id));
    } catch (error) {
      toast.error(apiError(error, 'Could not load the leaderboard'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={selected}
          onChange={(event) => {
            setSelected(event.target.value);
            load(event.target.value);
          }}
          className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
        >
          {hackathons.map((hackathon) => (
            <option key={hackathon.id} value={hackathon.id}>
              {hackathon.name} {hackathon.edition ? `· ${hackathon.edition}` : ''}
            </option>
          ))}
        </select>
        <Button variant="secondary" size="sm" onClick={() => load(selected)}>
          Refresh scores
        </Button>
      </div>

      {loading ? (
        <PageLoader label="Loading leaderboard…" />
      ) : !data?.entries?.length ? (
        <EmptyState
          icon={Trophy}
          title="No published scores"
          message="Scores appear once judges have scored submitted projects."
        />
      ) : (
        <>
          <div className="panel p-5">
            <h2 className="font-display text-lg font-semibold text-white">{data.hackathon?.name}</h2>
            <p className="mt-1 text-[12px] text-slate-500">
              {data.entries.length} ranked projects · average score out of 50
            </p>
          </div>

          <div className="panel overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="table-base">
                <thead>
                  <tr>
                    <th className="w-16">Rank</th>
                    <th>Team</th>
                    <th>Project</th>
                    <th className="hidden sm:table-cell">Track</th>
                    <th className="text-right">Average</th>
                    <th className="text-right">Judges</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.entries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="font-mono text-slate-500">#{entry.rank}</td>
                      <td className="font-medium text-slate-200">{entry.team_name}</td>
                      <td className="text-slate-400">{entry.project_name}</td>
                      <td className="hidden text-slate-500 sm:table-cell">{entry.track}</td>
                      <td className="text-right font-semibold text-brand-200">{formatScore(entry.average_score)}</td>
                      <td className="text-right text-slate-500">{entry.judge_count}</td>
                      <td>
                        <Badge tone={entry.status === 'scored' ? 'lime' : 'brand'}>{entry.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
