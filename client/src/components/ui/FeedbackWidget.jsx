import { useState } from 'react';
import { CheckCircle2, MessageSquare, Star, X } from 'lucide-react';
import api from '../../services/api';

const fieldClass =
  'w-full rounded-xl border border-white/10 bg-ink-900/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition hover:border-white/20 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25';

export default function FeedbackWidget() {
  const [show, setShow] = useState(false);
  const [thanks, setThanks] = useState(false);
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');

  const close = () => {
    setShow(false);
    setThanks(false);
    setQ1('');
    setQ2('');
  };

  const handleSubmit = async () => {
    if (!q1 || !q2) return alert('Please answer both questions');
    try {
      await api.post('/content/feedback', { q1, q2, page: window.location.pathname });
    } catch {
      alert('Could not send your feedback. Check your connection and try again.');
      return;
    }
    setThanks(true);
    setTimeout(close, 2000);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex w-[min(21rem,calc(100vw-2.5rem))] flex-col items-end gap-3 print:hidden">
      {show && (
        <div className="panel w-full p-5">
          {thanks ? (
            <div className="text-center">
              <CheckCircle2 size={30} className="mx-auto mb-3 text-brand-400" />
              <h3 className="font-display font-semibold text-white">Thanks!</h3>
              <p className="mt-1 text-sm text-slate-500">Your feedback has been submitted.</p>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-semibold text-white">Help us improve</h3>
                  <p className="mt-1 text-sm text-slate-500">Tell us about your visit to KITC.</p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close feedback"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-brand-500/10 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="mt-4 text-[13px] font-medium text-slate-300">How was your experience?</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { value: '👍 Great', label: '👍 Great' },
                  { value: '👎 Poor', label: '👎 Poor' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setQ1(option.value)}
                    className={
                      'rounded-xl border px-3 py-2 text-sm font-medium transition ' +
                      (q1 === option.value
                        ? 'border-brand-500 bg-brand-500/12 text-brand-200'
                        : 'border-white/10 bg-ink-900/80 text-slate-300 hover:border-brand-400/60')
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <p className="mt-4 text-[13px] font-medium text-slate-300">What could we improve?</p>
              <textarea
                rows={3}
                value={q2}
                onChange={(e) => setQ2(e.target.value)}
                placeholder="Share your thoughts…"
                className={`mt-2 resize-none ${fieldClass}`}
              />

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={close}
                  className="flex-1 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-slate-400 transition hover:text-white"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1 rounded-xl bg-navy-500 px-3 py-2 text-xs font-semibold text-onbrand transition hover:bg-navy-600 active:bg-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
                >
                  Submit
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => (show ? close() : setShow(true))}
        className="inline-flex items-center gap-2 rounded-full bg-navy-500 px-4 py-2.5 text-[13px] font-semibold text-onbrand shadow-[0_10px_26px_-12px_rgba(0,112,168,0.8)] transition hover:bg-navy-600 active:bg-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-300 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
      >
        {show ? <X size={15} /> : <MessageSquare size={15} />}
        {show ? 'Close feedback' : 'Give Feedback'}
        {!show && <Star size={13} className="text-onbrand/80" />}
      </button>
    </div>
  );
}
