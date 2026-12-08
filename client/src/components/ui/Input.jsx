import { forwardRef, useId } from 'react';
import cn from '../../utils/cn';

const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, className, containerClassName, as = 'input', rows = 4, options = [], ...props },
  ref
) {
  const id = useId();
  const base = cn(
    'w-full rounded-xl border bg-ink-900/80 px-4 text-sm text-slate-100 placeholder:text-slate-500 transition',
    'focus:border-brand-400 focus:ring-2 focus:ring-brand-500/25 focus:outline-none',
    error ? 'border-red-500/60' : 'border-white/10 hover:border-white/20',
    Icon && 'pl-11',
    as === 'textarea' ? 'py-3' : 'h-11',
    className
  );

  return (
    <div className={cn('w-full', containerClassName)}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && <Icon size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-500" />}
        {as === 'textarea' ? (
          <textarea id={id} ref={ref} rows={rows} className={base} {...props} />
        ) : as === 'select' ? (
          <select id={id} ref={ref} className={cn(base, 'appearance-none pr-9')} {...props}>
            {options.map((option) => (
              <option key={option.value} value={option.value} className="bg-ink-800">
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input id={id} ref={ref} className={base} {...props} />
        )}
        {as === 'select' && (
          <svg
            className="pointer-events-none absolute right-3.5 top-4 h-4 w-4 text-slate-500"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </svg>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
});

export default Input;
