import { Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import api from '../../services/api';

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
      <div className="flex items-center gap-2 text-sm text-lime-400">
        <CheckCircle size={16} />
        Subscribed!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`flex gap-2 ${compact ? 'flex-col sm:flex-row' : ''}`}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className="flex-1 rounded-xl border border-slate-700/60 bg-white px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none"
        required
      />
      <button
        type="submit"
        className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-onbrand hover:bg-brand-400 transition"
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