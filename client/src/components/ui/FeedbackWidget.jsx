import { Star, ThumbsUp, ThumbsDown, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function FeedbackWidget() {
  const [showing, setShowing] = useState(false);
  const [phase, setPhase] = useState('thumbs'); // 'thumbs' | 'questions' | 'thankyou'
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');

  useEffect(() => {
    // Show widget after 30 seconds on page
    const timer = setTimeout(() => setShowing(true), 30000);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = () => {
    if (!q1 || !q2) return;
    // Send feedback to backend endpoint
    fetch('/api/content/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q1, q2, timestamp: new Date().toISOString() }),
    }).catch(() => alert('Feedback submitted (offline mode)'));
    setPhase('thankyou');
    setTimeout(() => setShowing(false), 3000);
  };

  if (!showing) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-full">
      <div className="panel p-6 rounded-xl border border-white/10 bg-slate-900/80 backdrop-blur-sm shadow-lg">
        {phase === 'thumbs' ? (
          <div className="text-center space-y-4">
            <h3 className="font-display font-semibold text-white">Help Us Improve</h3>
            <p className="text-sm text-slate-400">We'd love your feedback on KITC HackFest</p>

            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setQ1('👍 Great experience!')}
                className="flex-1 rounded-xl bg-slate-800 p-4 border border-white/10 text-white font-display hover:bg-cyan-500 transition"
              >
                <Star size={20} className="mr-2" /> Great
              </button>
            </div>

            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setQ1('👎 Needs improvement')}
                className="flex-1 rounded-xl bg-slate-800 p-4 border border-white/10 text-white font-display hover:bg-red-500 transition"
              >
                <AlertCircle size={20} className="mr-2" /> Needs improvement
              </button>
            </div>
          </div>
        ) : phase === 'questions' ? (
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-white">Two Quick Questions</h3>
            <p className="text-sm text-slate-400">Your input helps us make future events better</p>

            <div>
              <label className="block text-sm text-slate-300 mb-2">How was your hackathon experience overall?</label>
              <select
                value={q1}
                onChange={(e) => setQ1(e.target.value)}
                className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-white appearance-none"
              >
                <option value="">Select...</option>
                <option>🔥 Excellent</option>
                <option>👍 Good</option>
                <option>😐 Okay</option>
                <option>👎 Could be better</option>
                <option>💥 Poor</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2">What could we improve for the next hackathon?</label>
              <textarea
                value={q2}
                onChange={(e) => setQ2(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-white resize-none focus:outline-none focus:border-cyan-500"
                placeholder="Share your thoughts...">
              </textarea>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setPhase('thankyou')}
                className="flex-1 rounded-xl bg-slate-800 p-3 font-display text-sm text-white hover:bg-cyan-500 transition"
              >
                Skip
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 rounded-xl bg-cyan-500 p-3 font-display font-medium text-slate-900 hover:bg-cyan-400 transition"
              >
                Submit
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <CheckCircle size={48} className="text-lime-400 mb-3" />
            <h3 className="font-display font-semibold text-white">Thanks!</h3>
            <p className="text-sm text-slate-400">Your feedback has been submitted.</p>
            <p className="text-xs text-slate-500 mt-1">We read every response and use it to improve future events.</p>
            <button
              onClick={() => setShowing(false)}
              className="mt-3 rounded-xl bg-slate-800 p-3 font-display text-sm text-white hover:bg-cyan-500 transition"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}