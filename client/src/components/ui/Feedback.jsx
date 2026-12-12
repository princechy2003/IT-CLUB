import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import cn from '../../utils/cn';

export function Spinner({ className }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-brand-300', className)} />;
}

// Skeleton blocks stand in for content while it loads. `bg-slate-800` is the
// light mint-grey of the theme, so the block matches the cards around it.
export function Skeleton({ className }) {
  return (
    <div
      className={cn('motion-safe:animate-pulse rounded-xl bg-slate-800', className)}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton({ lines = 3, className }) {
  return (
    <div className={cn('panel space-y-3 p-5', className)}>
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-2.5 w-1/3" />
        </div>
      </div>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className={cn('h-2.5', index === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );
}

export function CardGridSkeleton({
  count = 6,
  columns = 'sm:grid-cols-2 lg:grid-cols-3',
  lines = 3,
  className,
}) {
  return (
    <div className={cn('grid gap-4', columns, className)} aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} lines={lines} />
      ))}
    </div>
  );
}

// The page loader: the club mark breathing over a soft brand sweep. It reads
// as part of the site instead of a blank screen with a spinner.
export function PageLoader({ label = 'Loading…', compact = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex w-full flex-col items-center justify-center gap-4 text-center',
        compact ? 'py-10' : 'min-h-[40vh] py-16'
      )}
    >
      <span className="relative grid h-16 w-16 place-items-center">
        <span
          className="absolute inset-0 rounded-2xl bg-brand-500/15 motion-safe:animate-ping"
          aria-hidden="true"
        />
        <span className="relative grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-ink-900 shadow-panel">
          <img
            src="/brand/kitc-mark.png"
            alt=""
            aria-hidden="true"
            className="h-9 w-9 object-contain motion-safe:animate-pulseSoft"
          />
        </span>
      </span>

      <span className="h-1.5 w-48 overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
        <span className="block h-full w-1/3 rounded-full bg-gradient-to-r from-brand-500 via-navy-500 to-navy-700 motion-safe:animate-loaderSlide" />
      </span>

      <span className="text-sm font-medium text-slate-500">{label}</span>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
      <AlertTriangle className="h-8 w-8 text-amber-400" />
      <p className="max-w-md text-sm text-slate-300">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 hover:bg-white/5"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', message, action, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
      <Icon className="h-8 w-8 text-slate-600" />
      <div>
        <p className="font-display text-base font-semibold text-slate-200">{title}</p>
        {message && <p className="mt-1 max-w-md text-sm text-slate-500">{message}</p>}
      </div>
      {action}
    </div>
  );
}

export default Spinner;
