import { Search } from 'lucide-react';
import { EVENT_CATEGORIES, EVENT_MODES } from '../../utils/constants';
import cn from '../../utils/cn';

export default function EventFilter({ filters, onChange }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="panel mb-8 flex flex-col gap-4 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => set({ search: event.target.value })}
            placeholder="Search events, workshops, bootcamps…"
            className="h-11 w-full rounded-xl border border-white/10 bg-ink-900/80 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
            aria-label="Search events"
          />
        </div>
        <select
          value={filters.mode}
          onChange={(event) => set({ mode: event.target.value })}
          className="h-11 rounded-xl border border-white/10 bg-ink-900/80 px-3.5 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
          aria-label="Filter by mode"
        >
          <option value="">Any mode</option>
          {EVENT_MODES.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {mode.label}
            </option>
          ))}
        </select>
      </div>

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {[{ value: '', label: 'All events' }, ...EVENT_CATEGORIES].map((category) => {
          const active = filters.category === category.value;
          return (
            <button
              key={category.value || 'all'}
              type="button"
              onClick={() => set({ category: category.value })}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition',
                active
                  ? 'border-brand-500/50 bg-brand-500/20 text-brand-600'
                  : 'border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200'
              )}
              aria-pressed={active}
            >
              {category.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
