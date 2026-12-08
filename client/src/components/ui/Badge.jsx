import cn from '../../utils/cn';

const tones = {
  brand: 'bg-brand-500/15 text-brand-200 border-brand-500/30',
  lime: 'bg-lime-400/10 text-lime-400 border-lime-400/30',
  amber: 'bg-amber-400/10 text-amber-300 border-amber-400/30',
  red: 'bg-red-500/10 text-red-300 border-red-500/30',
  slate: 'bg-white/[0.04] text-slate-300 border-white/10',
  cyan: 'bg-accent-400/10 text-accent-400 border-accent-400/30',
  violet: 'bg-violet-500/10 text-violet-600 border-violet-500/30',
};

export default function Badge({ children, tone = 'slate', className, dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
        tones[tone] || tones.slate,
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
