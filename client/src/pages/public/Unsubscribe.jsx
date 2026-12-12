import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, MailX } from 'lucide-react';
import { Section } from '../../components/layout/Section';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { useMeta } from '../../hooks/useMeta';

export default function Unsubscribe() {
  useMeta({ title: 'Unsubscribe', description: 'Leave the KITC newsletter list.' });
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const token = params.get('token') || '';
  const [state, setState] = useState({ status: 'idle', message: '' });

  useEffect(() => {
    if (!email || !token) {
      setState({ status: 'error', message: 'This unsubscribe link is incomplete.' });
      return;
    }

    let alive = true;
    setState({ status: 'loading', message: '' });
    api
      .post('/community/newsletter/unsubscribe', { email, token })
      .then(() => alive && setState({ status: 'done', message: `${email} is unsubscribed.` }))
      .catch((error) => {
        const message = error?.response?.data?.message || 'This unsubscribe link is not valid.';
        if (alive) setState({ status: 'error', message });
      });

    return () => {
      alive = false;
    };
  }, [email, token]);

  return (
    <Section>
      <div className="panel mx-auto max-w-lg p-8 text-center">
        {state.status === 'loading' && (
          <>
            <Loader2 size={26} className="mx-auto animate-spin text-brand-300" />
            <p className="mt-4 text-sm text-slate-400">Updating your subscription…</p>
          </>
        )}

        {state.status === 'done' && (
          <>
            <CheckCircle2 size={28} className="mx-auto text-lime-300" />
            <h1 className="mt-4 font-display text-2xl font-bold text-white">You are unsubscribed</h1>
            <p className="mt-2 text-sm text-slate-400">{state.message}</p>
            <p className="mt-2 text-sm text-slate-400">
              You can still follow club events on the site. Changed your mind? Subscribe again in the footer.
            </p>
            <Button to="/" variant="secondary" className="mt-6">
              Back to the home page
            </Button>
          </>
        )}

        {state.status === 'error' && (
          <>
            <MailX size={28} className="mx-auto text-amber-300" />
            <h1 className="mt-4 font-display text-2xl font-bold text-white">Link not valid</h1>
            <p className="mt-2 text-sm text-slate-400">{state.message}</p>
            <p className="mt-2 text-sm text-slate-500">
              Use the unsubscribe link at the bottom of a club email, or{' '}
              <Link to="/contact" className="text-brand-300 hover:underline">
                contact the club
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </Section>
  );
}
