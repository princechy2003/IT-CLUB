import { Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import api from '../../api/client';

export default function NewsletterSignup({ compact = false }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      const { data } = await api.post('/community/newsletter', { email });
      setStatus('success');
      setMessage(data.message || 'Subscribed!');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Something went wrong. Try again.');
    }
  };

  if (status === 'success') {
    return (
      <div className="flex items-center gap-2 text-sm text-lime-400">
        <CheckCircle size={16} />
        {message}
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
        className="flex-1 rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        required
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-cyan-400 transition disabled:opacity-50"
      >
        {status === 'loading' ? '...' : 'Subscribe'}
      </button>
      {status === 'error' && (
        <div className="flex items-center gap-1 text-xs text-red-400">
          <AlertCircle size={12} />
          {message}
        </div>
      )}
    </form>
  );
}