import { useEffect, useState } from 'react';
import { Download, Eye, Mail, Send, Users } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { EmptyState, PageLoader } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import adminApi from '../../services/adminApi';
import { apiError } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const saveBlob = (data, filename) => {
  const url = URL.createObjectURL(new Blob([data]));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export default function AdminNewsletter() {
  const toast = useToast();
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.newsletterSubscribers();
      setSubscribers(res.data.subscribers || []);
    } catch (error) {
      toast.error(apiError(error, 'Could not load subscribers'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const showPreview = async () => {
    if (!subject.trim() || message.trim().length < 20) {
      toast.error('Write a subject and a message of at least 20 characters');
      return;
    }
    setBusy('preview');
    try {
      const res = await adminApi.previewNewsletter({ subject, message });
      setPreview(res.data.html);
    } catch (error) {
      toast.error(apiError(error, 'Could not build the preview'));
    } finally {
      setBusy('');
    }
  };

  const send = async () => {
    if (!subject.trim() || message.trim().length < 20) {
      toast.error('Write a subject and a message of at least 20 characters');
      return;
    }
    if (!window.confirm(`Send this email to ${subscribers.length} subscribers?`)) return;
    setBusy('send');
    try {
      const res = await adminApi.sendNewsletter({ subject, message });
      setResult(res.data);
      toast.success(res.message);
    } catch (error) {
      toast.error(apiError(error, 'Could not send the campaign'));
    } finally {
      setBusy('');
    }
  };

  const sendTest = async () => {
    if (!testEmail.trim()) {
      toast.error('Enter the address for the test email');
      return;
    }
    setBusy('test');
    try {
      await adminApi.sendNewsletter({ subject, message: message || 'Test message', testEmail });
      toast.success(`Test email sent to ${testEmail}`);
    } catch (error) {
      toast.error(apiError(error, 'Could not send the test email'));
    } finally {
      setBusy('');
    }
  };

  const exportCsv = async () => {
    try {
      const res = await adminApi.exportNewsletterCsv();
      saveBlob(res.data, 'newsletter_subscribers.csv');
    } catch (error) {
      toast.error(apiError(error, 'Could not export the list'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/12 text-brand-300">
            <Users size={18} />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-white">{subscribers.length}</p>
            <p className="text-[12px] text-slate-500">active subscribers</p>
          </div>
        </div>
        <Button variant="secondary" icon={Download} onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel p-5">
          <h2 className="font-display text-base font-semibold text-white">Write a campaign</h2>
          <p className="mt-1 text-[12px] text-slate-500">
            Every subscriber gets the club email template and an unsubscribe link.
          </p>
          <div className="mt-4 space-y-3">
            <Input
              label="Subject"
              placeholder="KITC March update — new workshop seats"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            />
            <Input
              as="textarea"
              rows={9}
              label="Message"
              placeholder="Plain text. Line breaks are kept in the email."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={Eye} loading={busy === 'preview'} onClick={showPreview}>
                Preview
              </Button>
              <Button variant="secondary" icon={Mail} loading={busy === 'test'} onClick={sendTest}>
                Send test
              </Button>
              <Button icon={Send} loading={busy === 'send'} onClick={send}>
                Send to all
              </Button>
            </div>
            <div className="flex gap-2">
              <Input
                label="Test address"
                type="email"
                placeholder="you@example.com"
                value={testEmail}
                onChange={(event) => setTestEmail(event.target.value)}
              />
            </div>
            {result && (
              <p className="rounded-xl border border-lime-400/25 bg-lime-400/[0.06] p-3 text-[12px] text-lime-200">
                Sent {result.sent} of {result.total}. Failed: {result.failed}.
              </p>
            )}
            <p className="text-[11px] text-slate-500">
              Without SMTP credentials, emails are written to the server log instead of sent.
            </p>
          </div>
        </section>

        <section className="panel p-5">
          <h2 className="font-display text-base font-semibold text-white">Email preview</h2>
          {preview ? (
            <iframe
              title="Newsletter email preview"
              srcDoc={preview}
              sandbox=""
              className="mt-4 h-[420px] w-full rounded-xl border border-white/10 bg-white"
            />
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-white/10 px-4 py-10 text-center text-[13px] text-slate-500">
              Write a subject and message, then choose Preview.
            </p>
          )}
        </section>
      </div>

      <section className="panel overflow-hidden p-0">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <h2 className="font-display text-base font-semibold text-white">Subscribers</h2>
        </div>
        {loading ? (
          <PageLoader label="Loading subscribers…" compact />
        ) : subscribers.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No subscribers yet"
            message="The signup form in the site footer adds people here."
          />
        ) : (
          <div className="max-h-[420px] overflow-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Email</th>
                  <th className="hidden sm:table-cell">Subscribed</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((subscriber) => (
                  <tr key={subscriber.id}>
                    <td className="text-slate-200">{subscriber.email}</td>
                    <td className="hidden text-slate-500 sm:table-cell">
                      {formatDate(subscriber.subscribed_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
