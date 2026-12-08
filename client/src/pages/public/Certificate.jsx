import { useEffect, useState } from 'react';
import { useMeta } from '../../hooks/useMeta';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Feedback';
import teamApi from '../../services/teamApi';
import { formatDate } from '../../utils/formatters';

export default function Certificate() {
  useMeta();
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    teamApi
      .certificate(code)
      .then((res) => alive && setData(res.data))
      .catch((err) => alive && setError(err.message || 'Could not load the certificates'));
    return () => {
      alive = false;
    };
  }, [code]);

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-white">Certificates unavailable</h1>
        <p className="mt-2 text-sm text-slate-400">{error}</p>
        <Button to="/" className="mt-6" variant="secondary">
          Back to the site
        </Button>
      </div>
    );
  }

  if (!data) return <PageLoader label="Preparing certificates…" />;

  const { team, hackathon } = data;
  const eventName = hackathon?.name || 'KITC Hackfest';
  const eventDate = hackathon?.start_at ? formatDate(hackathon.start_at) : '';

  return (
    // `white` is remapped to the club ink in the theme, so the paper colour is explicit.
    <div className="min-h-screen bg-[#FFFFFF] text-[#0B4E33]">
      <div className="no-print mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-5">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600">
          <ArrowLeft size={15} /> Back to the site
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-slate-500">
            {team.members.length} certificate{team.members.length === 1 ? '' : 's'} · {team.name}
          </span>
          <Button onClick={() => window.print()} icon={Printer}>
            Print / save as PDF
          </Button>
        </div>
      </div>

      <div className="cert-sheet mx-auto flex max-w-5xl flex-col gap-8 px-6 pb-16">
        {team.members.map((member) => (
          <article
            key={member.id}
            className="certificate relative overflow-hidden rounded-2xl border-[3px] border-[#006837]/25 bg-[#F9FCFA] px-10 py-12 shadow-panel"
          >
            <span className="pointer-events-none absolute inset-3 rounded-xl border border-[#006837]/20" aria-hidden="true" />
            <div className="relative flex items-start justify-between gap-6">
              <div className="flex items-center gap-3">
                <img src="/brand/kitc-mark.png" alt="" className="h-12 w-12 object-contain" />
                <div className="leading-tight">
                  <p className="font-display text-[13px] font-bold tracking-tight">KITC — Kasturi IT Club</p>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#5E7D6B]">
                    Kasturi College · Itahari, Nepal
                  </p>
                </div>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#5E7D6B]">
                {team.invite_code}
              </p>
            </div>

            <div className="relative mt-10 text-center">
              <p className="font-display text-[11px] font-semibold uppercase tracking-[0.35em] text-[#006837]">
                Certificate of Participation
              </p>
              <p className="mt-4 text-[12px] uppercase tracking-[0.2em] text-[#5E7D6B]">This is to certify that</p>
              <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">{member.name}</h1>
              <p className="mx-auto mt-5 max-w-2xl text-[14px] leading-relaxed text-[#355C49]">
                participated in <span className="font-semibold text-[#0B4E33]">{eventName}</span>
                {eventDate ? ` held on ${eventDate}` : ''} at Kasturi College, Itahari, with team{' '}
                <span className="font-semibold text-[#0B4E33]">{team.name}</span>
                {team.track ? ` in the ${team.track} track` : ''}.
              </p>
            </div>

            <div className="relative mt-12 flex flex-wrap items-end justify-between gap-8">
              <div className="text-center">
                <div className="h-10 w-44 border-b border-[#0B4E33]/30" />
                <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[#5E7D6B]">Faculty coordinator</p>
              </div>
              <div className="text-center">
                <div className="h-10 w-44 border-b border-[#0B4E33]/30" />
                <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[#5E7D6B]">Club president</p>
              </div>
              <div className="text-center">
                <div className="h-10 w-44 border-b border-[#0B4E33]/30" />
                <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[#5E7D6B]">Date</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <style>{`
        @media print {
          @page { size: A4 landscape; margin: 8mm; }
          body { background: #fff !important; }
          .no-print { display: none !important; }
          .cert-sheet { display: block !important; max-width: none !important; padding: 0 !important; }
          .certificate {
            break-after: page;
            page-break-after: always;
            box-shadow: none !important;
            border-radius: 0 !important;
            min-height: 185mm;
          }
          .certificate:last-child { break-after: auto; page-break-after: auto; }
        }
      `}</style>
    </div>
  );
}
