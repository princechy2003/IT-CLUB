import { useEffect, useState } from 'react';
import { CheckCheck, MessageSquareHeart, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

export default function AdminFeedback() {
  const toast = useToast();
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.feedback({ status: filter || undefined });
      setFeedback(res.data.feedback || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load feedback'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const markRead = async (item) => {
    try {
      await adminApi.setFeedbackStatus(item.id, item.status === 'read' ? 'new' : 'read');
      setFeedback((list) =>
        list.map((row) => (row.id === item.id ? { ...row, status: item.status === 'read' ? 'new' : 'read' } : row))
      );
    } catch (error) {
      toast.error(apiError(error, 'Could not update the feedback'));
    }
  };

  const remove = async (item) => {
    if (!window.confirm('Delete this feedback?')) return;
    try {
      await adminApi.removeFeedback(item.id);
      setFeedback((list) => list.filter((row) => row.id !== item.id));
      toast.success('Feedback deleted');
    } catch (error) {
      toast.error(apiError(error, 'Could not delete the feedback'));
    }
  };

  const unread = feedback.filter((item) => item.status !== 'read').length;
  const positive = feedback.filter((item) => /great|good|👍/i.test(item.rating || '')).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
        >
          <option value="">All feedback</option>
          <option value="new">Unread</option>
          <option value="read">Read</option>
        </select>
        <p className="text-[12px] text-slate-500">
          {unread} unread · {positive} positive of {feedback.length}
        </p>
      </div>

      {loading ? (
        <PageLoader label="Loading feedback…" />
      ) : feedback.length === 0 ? (
        <EmptyState
          icon={MessageSquareHeart}
          title="No feedback yet"
          message="Answers from the Give Feedback button on the site land here."
        />
      ) : (
        <div className="space-y-2">
          {feedback.map((item) => (
            <article key={item.id} className="panel p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={item.status === 'read' ? 'slate' : 'amber'}>{item.status}</Badge>
                {item.rating && (
                  <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                    {item.rating}
                  </span>
                )}
                {item.page && <span className="text-[11px] text-slate-500">on {item.page}</span>}
                <span className="ml-auto text-[11px] text-slate-500">{formatDateTime(item.created_at)}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-slate-300">
                {item.message}
              </p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="secondary" icon={CheckCheck} onClick={() => markRead(item)}>
                  {item.status === 'read' ? 'Mark unread' : 'Mark read'}
                </Button>
                <Button size="sm" variant="ghost" icon={Trash2} onClick={() => remove(item)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
