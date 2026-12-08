import { useEffect, useState } from 'react';
import { Inbox, Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

export default function AdminMessages() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [openMessage, setOpenMessage] = useState(null);
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.contacts({ status: filter || undefined });
      setMessages(res.data.contacts || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load messages'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const markRead = async (message) => {
    if (message.status !== 'new') return;
    try {
      await adminApi.updateContact(message.id, { status: 'read' });
      setMessages((list) => list.map((item) => (item.id === message.id ? { ...item, status: 'read' } : item)));
    } catch {
      /* non-critical */
    }
  };

  const open = async (message) => {
    setOpenMessage(message);
    setReply('');
    await markRead(message);
  };

  const sendReply = async () => {
    if (reply.trim().length < 2) return;
    setBusy(true);
    try {
      await adminApi.replyContact(openMessage.id, { reply_message: reply.trim() });
      toast.success('Reply sent');
      setMessages((list) =>
        list.map((item) => (item.id === openMessage.id ? { ...item, status: 'replied', reply_message: reply.trim() } : item))
      );
      setOpenMessage(null);
    } catch (error) {
      toast.error(apiError(error, 'Could not send the reply'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (message) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await adminApi.removeContact(message.id);
      setMessages((list) => list.filter((item) => item.id !== message.id));
      setOpenMessage(null);
    } catch (error) {
      toast.error(apiError(error, 'Could not delete the message'));
    }
  };

  const tone = { new: 'amber', read: 'slate', replied: 'lime' };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="h-10 rounded-xl border border-white/10 bg-ink-900/80 px-3 text-sm text-slate-200 focus:border-brand-400 focus:outline-none"
        >
          <option value="">All messages</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
        </select>
        <p className="text-[12px] text-slate-500">{messages.filter((message) => message.status === 'new').length} unread</p>
      </div>

      {loading ? (
        <PageLoader label="Loading inbox…" />
      ) : messages.length === 0 ? (
        <EmptyState icon={Inbox} title="Inbox empty" message="Messages from the contact form land here." />
      ) : (
        <div className="space-y-2">
          {messages.map((message) => (
            <button
              key={message.id}
              type="button"
              onClick={() => open(message)}
              className="panel w-full p-4 text-left transition hover:border-brand-500/30"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={tone[message.status]}>{message.status}</Badge>
                <span className="text-[12px] font-medium text-slate-200">{message.name}</span>
                <span className="text-[11px] text-slate-500">{message.email}</span>
                <span className="ml-auto text-[11px] text-slate-500">{formatDateTime(message.created_at)}</span>
              </div>
              <p className="mt-1.5 text-[13.5px] font-medium text-slate-200">{message.subject}</p>
              <p className="line-clamp-1 text-[12px] text-slate-500">{message.message}</p>
            </button>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(openMessage)}
        onClose={() => setOpenMessage(null)}
        title={openMessage?.subject || 'Message'}
        description={openMessage ? `${openMessage.name} · ${openMessage.email}` : ''}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => openMessage && remove(openMessage)} icon={Trash2}>
              Delete
            </Button>
            <Button onClick={sendReply} loading={busy} icon={Reply} disabled={reply.trim().length < 2}>
              Send reply
            </Button>
          </>
        }
      >
        {openMessage && (
          <div className="space-y-4">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-[13px] leading-relaxed text-slate-300">
              {openMessage.message}
            </div>
            {openMessage.reply_message && (
              <div className="rounded-xl border border-lime-400/20 bg-lime-400/[0.04] p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-lime-300">
                  <MailOpen size={12} /> Previous reply
                </p>
                <p className="mt-1.5 text-[13px] text-slate-300">{openMessage.reply_message}</p>
              </div>
            )}
            <div>
              <label className="label" htmlFor="reply">
                Your reply
              </label>
              <textarea
                id="reply"
                rows={5}
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                placeholder="Write a reply — it is emailed to the sender."
                className="w-full rounded-xl border border-white/10 bg-ink-900/80 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
              />
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                <Mail size={11} /> Requires SMTP credentials in server/.env; otherwise it is logged to the console.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
