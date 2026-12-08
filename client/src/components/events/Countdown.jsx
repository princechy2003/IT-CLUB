import useCountdown from '../../hooks/useCountdown';
import cn from '../../utils/cn';

export default function Countdown({ target, label = 'Kickoff countdown', compact = false, className }) {
  const { days, hours, minutes, seconds, isPast } = useCountdown(target);

  const units = [
    { value: days, label: 'Days' },
    { value: hours, label: 'Hours' },
    { value: minutes, label: 'Mins' },
    { value: seconds, label: 'Secs' },
  ];

  return (
    <div className={cn(className)}>
      {!compact && (
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          {isPast ? 'Event finished' : label}
        </p>
      )}
      <div className={cn('flex gap-2', compact && 'gap-1.5')}>
        {units.map((unit) => (
          <div
            key={unit.label}
            className={cn(
              'flex-1 rounded-xl border border-white/10 bg-ink-900/70 text-center',
              compact ? 'px-1.5 py-1' : 'px-2 py-2.5'
            )}
          >
            <div
              className={cn(
                'font-display font-bold tabular-nums text-white',
                compact ? 'text-base' : 'text-2xl sm:text-3xl'
              )}
            >
              {unit.value}
            </div>
            <div className={cn('font-medium uppercase tracking-wider text-slate-500', compact ? 'text-[8px]' : 'text-[10px]')}>
              {unit.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
