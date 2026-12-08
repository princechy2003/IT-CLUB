import { useEffect, useState } from 'react';
import { useMeta } from '../../hooks/useMeta';
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import HeroBanner from '../../components/hackathon/HeroBanner';
import Timeline from '../../components/hackathon/Timeline';
import PrizeCard from '../../components/hackathon/PrizeCard';
import FaqAccordion from '../../components/hackathon/FaqAccordion';
import AnnouncementList from '../../components/AnnouncementList';
import { Section, SectionHeading, Reveal } from '../../components/layout/Section';
import { PageLoader } from '../../components/ui/Feedback';
import Button from '../../components/ui/Button';
import useHackathon from '../../hooks/useHackathon';
import hackApi from '../../services/hackApi';
import { formatDateRange, formatDateTime } from '../../utils/formatters';

export default function Hackfest() {
  useMeta();
  const { hackathon, stats, loading } = useHackathon();
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    hackApi
      .announcements({ limit: 4 })
      .then((res) => setAnnouncements(res.data.announcements || []))
      .catch(() => setAnnouncements([]));
  }, []);

  if (loading) return <PageLoader label="Loading the hackathon…" />;

  if (!hackathon) {
    return (
      <Section>
        <div className="panel mx-auto max-w-xl p-10 text-center">
          <Trophy className="mx-auto h-9 w-9 text-brand-300" />
          <h1 className="mt-4 font-display text-2xl font-bold text-white">The next edition is being planned</h1>
          <p className="mt-2 text-sm text-slate-400">
            Follow KITC on social media or check the events page — dates drop there first.
          </p>
          <Button to="/events" className="mt-6">
            See upcoming events
          </Button>
        </div>
      </Section>
    );
  }

  const registrationClosed =
    !hackathon.registration_open ||
    (hackathon.registration_deadline && new Date(hackathon.registration_deadline) < new Date());

  return (
    <>
      <HeroBanner hackathon={hackathon} stats={stats} />

      {/* Quick facts */}
      <div className="container-page -mt-6 sm:-mt-8">
        <div className="panel grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: CalendarDays, label: 'Event dates', value: formatDateRange(hackathon.start_at, hackathon.end_at) },
            {
              icon: MapPin,
              label: 'Venue',
              value: hackathon.venue || 'To be announced',
              href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${hackathon.venue || 'Kasturi College'}, Itahari, Nepal`
              )}`,
            },
            { icon: Users, label: 'Team size', value: `${hackathon.min_team_size}–${hackathon.max_team_size} members` },
            {
              icon: ShieldCheck,
              label: 'Registration closes',
              value: hackathon.registration_deadline ? formatDateTime(hackathon.registration_deadline) : 'Open',
            },
          ].map((fact) => (
            <div key={fact.label} className="flex gap-3">
              <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-500/12 text-brand-300">
                <fact.icon size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{fact.label}</p>
                {fact.href ? (
                  <a
                    href={fact.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-brand-300 hover:text-brand-200"
                  >
                    <span className="truncate">{fact.value}</span> <ArrowUpRight size={12} className="shrink-0" />
                  </a>
                ) : (
                  <p className="truncate text-[13px] font-medium text-slate-200">{fact.value}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className="eyebrow">
              <Sparkles size={12} /> The flagship
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
              {hackathon.theme || 'Build something that matters'}
            </h2>
            <div className="prose-kitc mt-4 whitespace-pre-line">
              {(hackathon.description || '').split('\n\n').filter(Boolean).map((paragraph) => (
                <p key={paragraph.slice(0, 20)}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {[
                ['Mentors on the floor', 'Industry engineers and designers walk the aisles all weekend.'],
                ['Meals & snacks', 'Dinner, midnight chai and breakfast are on us.'],
                ['Internet & power', 'Every table gets a power strip and dedicated Wi-Fi.'],
                ['Free for Kasturi', 'Kasturi College students pay nothing to compete.'],
              ].map(([title, body]) => (
                <div key={title} className="flex gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-lime-400" />
                  <div>
                    <p className="text-[13px] font-semibold text-slate-200">{title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="panel p-6">
              <h3 className="font-display text-base font-semibold text-white">Ready to compete?</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {registrationClosed
                  ? 'Registration for this edition is closed. Follow the leaderboard to see who wins.'
                  : `Assemble ${hackathon.min_team_size}–${hackathon.max_team_size} teammates, pick a track and register. Approval usually takes under a day.`}
              </p>
              <Button to={registrationClosed ? '/leaderboard' : '/register'} className="mt-4 w-full">
                {registrationClosed ? 'View leaderboard' : 'Register your team'}
              </Button>
              <Button to="/leaderboard" variant="ghost" className="mt-2 w-full">
                See the leaderboard
              </Button>
              {hackathon.contact_email && (
                <p className="mt-4 text-center text-[11px] text-slate-500">
                  Questions? <a className="text-brand-300" href={`mailto:${hackathon.contact_email}`}>{hackathon.contact_email}</a>
                </p>
              )}
            </div>

            <div className="panel p-6">
              <h3 className="font-display text-base font-semibold text-white">Prize pool</h3>
              <p className="mt-1 font-display text-2xl font-bold text-gradient">{hackathon.prize_pool || 'TBA'}</p>
              <div className="mt-4 space-y-2.5">
                {(hackathon.prizes || []).map((prize, index) => (
                  <div key={prize.place} className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-2.5 last:border-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-slate-500">{prize.place}</p>
                      <p className="truncate text-[13px] font-medium text-slate-200">{prize.title}</p>
                    </div>
                    <span className="shrink-0 text-[13px] font-semibold text-amber-300">{prize.reward}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Tracks */}
      {hackathon.tracks?.length > 0 && (
        <Section id="tracks" className="pt-0">
          <SectionHeading
            eyebrow="Tracks"
            title="Pick a problem worth solving"
            description="Every team registers under one track. Judges evaluate projects within their track before the overall ranking."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {hackathon.tracks.map((track, index) => (
              <Reveal key={track.name} delay={index * 0.05}>
                <div className="panel panel-hover h-full p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-white">{track.name}</h3>
                    <span className="font-mono text-xs text-slate-600">0{index + 1}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{track.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {/* Timeline + prizes */}
      <Section className="pt-0">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="panel p-6 sm:p-8">
            <SectionHeading eyebrow="Schedule" title="How the weekend runs" />
            <Timeline items={hackathon.timeline} />
          </div>

          <div>
            <SectionHeading eyebrow="Rewards" title="What you're competing for" />
            <div className="grid gap-3 sm:grid-cols-2">
              {(hackathon.prizes || []).map((prize, index) => (
                <PrizeCard key={prize.place} prize={prize} index={index} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Rules */}
      {hackathon.rules?.length > 0 && (
        <Section className="pt-0">
          <SectionHeading eyebrow="Rules" title="The ground rules" description="Short version: build fresh, be honest, be kind." />
          <div className="grid gap-3 sm:grid-cols-2">
            {hackathon.rules.map((rule, index) => (
              <div key={rule} className="flex gap-3 rounded-xl border border-white/[0.07] bg-ink-800/50 p-4">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-500/15 text-[11px] font-bold text-brand-200">
                  {index + 1}
                </span>
                <p className="text-sm leading-relaxed text-slate-400">{rule}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Sponsors */}
      {hackathon.sponsors?.length > 0 && (
        <Section className="pt-0">
          <SectionHeading eyebrow="Backed by" title="Sponsors & partners" align="center" />
          <div className="flex flex-wrap items-center justify-center gap-3">
            {hackathon.sponsors.map((sponsor) => (
              <div
                key={sponsor.name}
                className="flex min-w-[150px] flex-col items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-4"
              >
                {sponsor.logo_url ? (
                  <img src={sponsor.logo_url} alt={sponsor.name} className="h-8 object-contain" />
                ) : (
                  <span className="font-display text-sm font-semibold text-slate-200">{sponsor.name}</span>
                )}
                <span className="text-[10px] uppercase tracking-[0.16em] text-slate-600">{sponsor.tier}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* FAQ + announcements */}
      <Section className="pt-0">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SectionHeading eyebrow="FAQ" title="Questions we get a lot" />
            <FaqAccordion items={hackathon.faqs} />
          </div>
          <div>
            <SectionHeading eyebrow="Notice board" title="Updates" />
            <AnnouncementList announcements={announcements} compact />
            <Button to="/leaderboard" variant="secondary" className="mt-4 w-full">
              <Megaphone size={15} /> Live leaderboard
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
