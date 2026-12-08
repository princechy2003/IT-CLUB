import { Star, ThumbsUp, ThumbsDown, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function FeedbackWidget({ trigger = false }) {
  const [show, setShow] = useState(false);
  const [phase, setPhase] = useState('thumbs'); // 'thanks'
  const [q1, setQ1] = useState('');
  const [q2, setQ2] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!q1 || !q2) return alert('Please answer both questions');
    try {
      await api.post('/content/feedback', { q1, q2 });
      setPhase('thanks');
      setTimeout(() => setShow(false), 2000);
    } catch (e) {
      alert('Feedback submitted (offline mode)');
      setPhase('thanks');
      setTimeout(() => setShow(false), 2000);
    }
  };

  if (!trigger && !show) return null;

  return (
    <div className="fixed top-6 right-6 z-50 max-w-sm">
      {show && phase !== 'thanks' ? (
        <div className="panel p-5 rounded-xl border border-white/10 bg-slate-900/80 backdrop-blur-sm shadow-lg">
          <h3 className="font-display font-semibold text-white">Help Us Improve</h3>
          <p className="text-sm text-slate-400">We'd love your feedback on KITC HackFest</p>

          <div className="mt-4">
            <label className="block text-sm text-slate-300 mb-2">How was your experience?</label>
            <div className="flex gap-2">
              <button
                onClick={() => setQ1('👍 Great')}
                className="flex-1 rounded-xl bg-slate-800 p-3 text-white font-display hover:bg-cyan-500 transition"
              >
                👍 Great
              </button>
              <button
                onClick={() => setQ1('👎 Poor')}
                className="flex-1 rounded-xl bg-slate-800 p-3 text-white font-display hover:bg-red-500 transition"
              >
                👎 Poor
              </button>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm text-slate-300 mb-2">What could we improve?</label>
            <textarea
              rows={2}
              onChange={(e) => setQ2(e.target.value)}
              className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-white resize-none focus:outline-none focus:border-cyan-500"
              placeholder="Share your thoughts...">
              </textarea>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => setShow(false)}
              className="flex-1 rounded-xl bg-slate-800 p-2 text-xs text-white font-display hover:bg-cyan-500 transition"
            >
              Skip
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 rounded-xl bg-cyan-500 p-2 text-xs font-medium text-slate-900 hover:bg-cyan-400 transition"
            >
              Submit
            </button>
          </div>
        </div>
      ) : show && phase === 'thanks' ? (
        <div className="panel p-5 rounded-xl border border-white/10 bg-slate-900/80 backdrop-blur-sm shadow-lg text-center">
          <CheckCircle size={32} className="text-lime-400 mb-3" />
          <h3 className="font-display font-semibold text-white">Thanks!</h3>
          <p className="text-sm text-slate-400">Your feedback has been submitted.</p>
          <button
            onClick={() => setShow(false)}
            className="mt-2 rounded-xl bg-slate-800 p-2 text-sm text-white font-display hover:bg-cyan-500 transition"
          >
            Close
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShow(true)}
          className="flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-cyan-400 transition"
        >
          <Star size={14} className="text-cyan-400" />
          Give Feedback
        </button>
      )}
    </div>
  );
}