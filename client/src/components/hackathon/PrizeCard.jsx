import { Award, Check } from 'lucide-react';
import cn from '../../utils/cn';

const accents = ['from-amber-400/25 to-amber-500/5 border-amber-400/30', 'from-slate-300/15 to-slate-400/5 border-slate-300/20', 'from-orange-500/20 to-orange-600/5 border-orange-400/25'];

export default function PrizeCard({ prize, index = 0 }) {
  return (
    <div
      className={cn(
        'panel relative overflow-hidden border bg-gradient-to-b p-5',
        accents[index] || 'from-white/[0.04] to-transparent border-white/10'
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">{prize.place}</p>
          <h4 className="mt-1 font-display text-base font-semibold text-white">{prize.title}</h4>
        </div>
        <Award size={20} className="text-amber-300/80" />
      </div>
      <p className="mt-3 font-display text-2xl font-bold text-white">{prize.reward || '—'}</p>
      {prize.perks?.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {prize.perks.map((perk) => (
            <li key={perk} className="flex items-start gap-1.5 text-xs text-slate-400">
              <Check size={12} className="mt-0.5 shrink-0 text-lime-400" />
              {perk}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
