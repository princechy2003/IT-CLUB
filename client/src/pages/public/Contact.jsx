import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Clock, Mail, MapPin, MessageSquare, Phone, Send } from 'lucide-react';
import { Section } from '../../components/layout/Section';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';
import useHackathon from '../../hooks/useHackathon';
import hackApi from '../../services/hackApi';
import { apiError, fieldErrors } from '../../services/api';
import { contactSchema } from '../../utils/validators';

export default function Contact() {
  const { settings } = useHackathon();
  const toast = useToast();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (values) => {
    try {
      await hackApi.contact(values);
      setSent(true);
      reset();
      toast.success('Message sent — we usually reply within two days.');
    } catch (error) {
      const fields = fieldErrors(error);
      Object.entries(fields).forEach(([field, message]) => setError(field, { message }));
      toast.error(apiError(error, 'Could not send your message'));
    }
  };

  const socials = settings?.socials || {};

  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <span className="eyebrow">
            <MessageSquare size={12} /> Contact
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Let&apos;s build something together
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-400">
            Questions about the hackathon, a workshop idea, sponsorship or volunteering — this reaches the
            KITC executive team directly.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: Mail, label: 'Email', value: settings?.email || 'kitc@kasturicollege.com', href: `mailto:${settings?.email || 'kitc@kasturicollege.com'}` },
              { icon: Phone, label: 'Phone', value: settings?.phone || '+977 9800000000', href: `tel:${(settings?.phone || '').replace(/\s/g, '')}` },
              { icon: MapPin, label: 'Campus', value: settings?.address || 'Kasturi College, Itahari-6, Sunsari, Nepal' },
              { icon: Clock, label: 'Club hours', value: 'Sun–Fri · 3:00 PM – 6:00 PM' },
            ].map((item) => (
              <div key={item.label} className="flex gap-3 rounded-xl border border-white/[0.07] bg-ink-800/50 p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-500/12 text-brand-300">
                  <item.icon size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} className="text-[13px] text-slate-200 hover:text-brand-200">
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-[13px] text-slate-200">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {Object.keys(socials).length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {Object.entries(socials).map(([key, url]) =>
                url ? (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] capitalize text-slate-400 transition hover:border-brand-500/40 hover:text-brand-200"
                  >
                    {key}
                  </a>
                ) : null
              )}
            </div>
          )}
        </div>

        <div className="panel p-6 sm:p-8">
          {sent ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-lime-400/10 text-lime-300">
                <Send size={22} />
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold text-white">Message received</h2>
              <p className="mt-2 max-w-sm text-sm text-slate-400">
                Thanks for reaching out. A member of the KITC team will reply to your email address soon.
              </p>
              <Button variant="secondary" className="mt-6" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-white">Send us a message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Your name" placeholder="Aayush Tamang" {...register('name')} error={errors.name?.message} />
                <Input label="Email" type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
              </div>
              <Input label="Subject" placeholder="Sponsorship enquiry" {...register('subject')} error={errors.subject?.message} />
              <Input
                as="textarea"
                rows={6}
                label="Message"
                placeholder="Tell us what you have in mind…"
                {...register('message')}
                error={errors.message?.message}
              />
              <Button type="submit" className="w-full" loading={isSubmitting} icon={Send}>
                Send message
              </Button>
              <p className="text-center text-[11px] text-slate-500">
                We use your email only to reply to this message.
              </p>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
