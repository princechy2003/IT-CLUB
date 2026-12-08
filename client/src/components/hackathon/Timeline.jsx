import { Check, Circle } from 'lucide-react';
import { formatDate, formatTime } from '../../utils/formatters';
import cn from '../../utils/cn';

export default function Timeline({ items = [] }) {
  if (!items.length) {
    return <p className="text-sm text-slate-500">The schedule will be published soon.</p>;
  }

  return (
    <ol className="relative space-y-1 border-l border-white/10 pl-0">
      {items.map((item, index) => {
        const done = item.status === 'done';
        const active = item.status === 'active';
        return (
          <li key={`${item.title}-${index}`} className="relative pl-8 pb-7 last:pb-0">
            <span
              className={cn(
                'absolute -left-[13px] top-0 grid h-6 w-6 place-items-center rounded-full border text-[10px]',
                done
                  ? 'border-lime-400/50 bg-lime-400/15 text-lime-300'
                  : active
                    ? 'border-brand-400 bg-brand-500/25 text-brand-600 shadow-glow'
                    : 'border-white/15 bg-ink-900 text-slate-600'
              )}
            >
              {done ? <Check size={12} /> : active ? <Circle size={8} className="fill-current animate-pulseSoft" /> : <Circle size={8} />}
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className={cn('font-display text-[15px] font-semibold', active ? 'text-white' : 'text-slate-200')}>
                {item.title}
              </h4>
              {item.date && (
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  {formatDate(item.date)} · {formatTime(item.date)}
                </span>
              )}
            </div>
            {item.description && <p className="mt-1 text-sm leading-relaxed text-slate-500">{item.description}</p>}
            {active && <span className="mt-2 inline-block text-[11px] font-semibold uppercase tracking-wider text-brand-300">Happening now</span>}
          </li>
        );
      })}
    </ol>
  );
}
