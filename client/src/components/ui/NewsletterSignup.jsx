import { Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import api from '../../services/api';
import cn from '../../utils/cn';

export default function NewsletterSignup({ compact = false }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'success' | 'error'

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    try {
      await api.post('/community/newsletter', { email });
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex items-center gap-2 text-sm text-brand-400">
        <CheckCircle size={16} />
        Subscribed!
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('flex gap-2', compact && 'flex-col sm:flex-row')}
    >
      <div className={cn('relative', compact ? 'w-full' : 'flex-1')}>
        <Mail
          size={15}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          aria-label="Email address"
          className="h-11 w-full rounded-xl border border-white/10 bg-ink-900/80 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 transition hover:border-white/20 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
          required
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-navy-500 px-5 text-sm font-medium text-onbrand shadow-[0_10px_26px_-14px_rgba(0,112,168,0.85)] transition hover:bg-navy-600 active:bg-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
      >
        Subscribe
      </button>
      {status === 'error' && (
        <div className="flex items-center gap-1 text-xs text-red-400">
          <AlertCircle size={12} />
          Something went wrong. Try again.
        </div>
      )}
    </form>
  );
}
