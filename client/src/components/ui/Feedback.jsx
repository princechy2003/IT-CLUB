import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import cn from '../../utils/cn';

export function Spinner({ className }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-brand-300', className)} />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 text-sm text-slate-400">
      <Spinner className="h-7 w-7" />
      {label}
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
