import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Code2,
  Github,
  GraduationCap,
  MapPin,
  Rocket,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EventCard from '../../components/events/EventCard';
import Countdown from '../../components/events/Countdown';
import AnnouncementList from '../../components/AnnouncementList';
import PrizeCard from '../../components/hackathon/PrizeCard';
import { Section, SectionHeading, Reveal } from '../../components/layout/Section';
import { CardGridSkeleton, PageLoader } from '../../components/ui/Feedback';
import useHackathon from '../../hooks/useHackathon';
import eventApi from '../../services/eventApi';
import hackApi from '../../services/hackApi';
import { formatDate } from '../../utils/formatters';

const pillars = [
  {
    icon: Trophy,
    title: 'Hackathons that ship',
    body: 'Our flagship KITC Hackfest puts 40+ teams in one room for 36 hours with mentors, meals and real prizes.',
  },
  {
    icon: Code2,
    title: 'Workshops, not lectures',
    body: 'Hands-on sessions on React, Python, design, Git and AI — you leave with a project, not just notes.',
  },
  {
    icon: Users,
    title: 'A community that shows up',
    body: 'Seniors mentor juniors, alumni come back to judge, and nobody builds alone. That is the KITC way.',
  },
  {
    icon: Github,
    title: 'Open source first',
    body: 'We contribute to public repos, run sprints and teach students to ship code the world can read.',
  },
];

export default function Programs() {
  const { hackathon, stats, settings, loading } = useHackathon();
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [contentLoading, setContentLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([eventApi.list({ limit: 3 }), hackApi.announcements({ limit: 2 })]).then((results) => {
      if (!alive) return;
      if (results[0].status === 'fulfilled') setEvents(results[0].value.data.events?.slice(0, 3) || []);
      if (results[1].status === 'fulfilled') setAnnouncements(results[1].value.data.announcements?.slice(0, 2) || []);
      setContentLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return <PageLoader label="Loading the club…" />;

  const statsToShow = settings?.stats?.length
    ? settings.stats
    : [
        { label: 'Active members', value: '180+' },
        { label: 'Events hosted', value: '40+' },
        { label: 'Hackathon editions', value: '3' },
        { label: 'Projects shipped', value: '65+' },
      ];

  return (
    <>
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 grid-backdrop opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-brand-500/25 blur-[120px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-accent-500/15 blur-[120px]" aria-hidden="true" />

        <div className="container-page relative grid gap-14 pb-16 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">
                <GraduationCap size={12} /> KITC · Programs
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-slate-400">
                <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-lime-400" />
                {settings?.stats?.[0]?.value || '180+'} members building
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-5 font-display text-[2.6rem] font-bold leading-[1.03] tracking-tight text-white sm:text-6xl"
            >
              Every program we run,
              <span className="text-gradient"> in one place.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-400"
            >
              This is the program desk of the KITC — Kasturi IT Club. Hackfest, workshops, bootcamps,
              open-source sprints and meetups: everything the club organises through the year, and how to join.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Button to="/hackfest" size="lg">
                {hackathon?.name || 'KITC Hackfest'} <ArrowRight size={17} />
              </Button>
              <Button to="/events" variant="secondary" size="lg">
                Browse events
              </Button>
            </motion.div>

            <div className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {statsToShow.slice(0, 4).map((stat) => (
                <div key={stat.label}>
                  <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
                  <div className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hackathon spotlight card */}
          {hackathon && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="relative"
            >
              <div className="absolute -inset-3 rounded-[26px] bg-gradient-to-br from-brand-500/25 via-transparent to-accent-400/20 blur-xl" aria-hidden="true" />
              <div className="panel relative overflow-hidden p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300">
                      Flagship event
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-bold text-white">{hackathon.name}</h2>
                    <p className="mt-1 text-sm text-slate-400">{hackathon.tagline}</p>
                  </div>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-200">
                    <Trophy size={18} />
                  </span>
                </div>

                <div className="mt-5 space-y-2 text-[13px] text-slate-400">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={14} className="text-brand-400" />
                    {formatDate(hackathon.start_at)} – {formatDate(hackathon.end_at)}
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin size={14} className="text-brand-400" />
                    {hackathon.venue}
                  </span>
                  <span className="flex items-center gap-2">
                    <Sparkles size={14} className="text-brand-400" />
                    Prize pool {hackathon.prize_pool}
                  </span>
                </div>

                <div className="mt-5 border-t border-white/[0.07] pt-5">
                  <Countdown target={hackathon.start_at} label="Kickoff in" compact />
                </div>

                <Button to="/register" className="mt-5 w-full" variant="secondary">
                  Register a team <ArrowUpRight size={15} />
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-white/[0.06] bg-ink-900/40 py-3">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.25em] text-slate-600">
          {Array.from({ length: 2 }).map((_, index) => (
            <span key={index} className="flex gap-10">
              {['Code', 'Create', 'Conquer', 'React', 'Node.js', 'MySQL', 'Design', 'AI', 'Open Source', 'Hackfest'].map((word) => (
                <span key={word} className="flex items-center gap-10">
                  {word}
                  <span className="h-1 w-1 rounded-full bg-brand-500/60" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Pillars */}
      <Section>
        <SectionHeading
          eyebrow="What we do"
          title="A club built around making things"
          description="Four things we show up for, every semester."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.06}>
              <div className="panel panel-hover h-full p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/12 text-brand-300">
                  <pillar.icon size={18} />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-white">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{pillar.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Events */}
      <Section className="pt-0">
        <SectionHeading
          eyebrow="On the calendar"
          title="Upcoming events"
          description="Workshops, bootcamps and meetups — open to students from every campus in Itahari."
          action={
            <Button to="/events" variant="ghost" size="sm">
              All events <ArrowRight size={15} />
            </Button>
          }
        />
        {contentLoading ? (
          <div role="status" aria-label="Loading events">
            <CardGridSkeleton count={3} />
          </div>
        ) : events.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="panel p-8 text-center text-sm text-slate-400">
            No upcoming events right now — check back soon or follow us on social media.
          </div>
        )}
      </Section>

      {/* Hackfest band */}
      {hackathon && (
        <Section className="pt-0">
          <div className="panel relative overflow-hidden p-7 sm:p-10">
            <div className="absolute inset-0 grid-backdrop opacity-40" aria-hidden="true" />
            <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <Badge tone="brand" dot>
                  {hackathon.status === 'live' ? 'Registration open' : 'Flagship hackathon'}
                </Badge>
                <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
                  {hackathon.name} · {hackathon.edition}
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-400">
                  {hackathon.description?.split('\n\n')[0]}
                </p>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
                  <span className="flex items-center gap-2">
                    <Zap size={14} className="text-lime-400" /> {hackathon.mode === 'offline' ? '36-hour sprint' : 'Remote sprint'}
                  </span>
                  <span className="flex items-center gap-2">
                    <Users size={14} className="text-brand-400" /> Teams of {hackathon.min_team_size}–
                    {hackathon.max_team_size}
                  </span>
                  <span className="flex items-center gap-2">
                    <Trophy size={14} className="text-amber-300" /> {hackathon.prize_pool} prize pool
                  </span>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button to="/hackfest">Explore the hackathon</Button>
                  <Button to="/register" variant="secondary">
                    Register now
                  </Button>
                </div>
              </div>

              <div className="grid gap-3">
                {(hackathon.prizes || []).slice(0, 2).map((prize, index) => (
                  <PrizeCard key={prize.place} prize={prize} index={index} />
                ))}
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* Announcements */}
      {announcements.length > 0 && (
        <Section className="pt-0">
          <SectionHeading eyebrow="Notice board" title="Latest from KITC" />
          <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
            <AnnouncementList announcements={announcements} compact />
            <div className="panel flex flex-col justify-between p-6">
              <div>
                <Rocket size={22} className="text-brand-300" />
                <h3 className="mt-3 font-display text-lg font-semibold text-white">New to code?</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Half of our members wrote their first line of code with KITC. Join a beginner workshop —
                  no experience, no laptop of your own required.
                </p>
              </div>
              <Button to="/events" variant="outline" className="mt-5">
                Find a beginner session
              </Button>
            </div>
          </div>
        </Section>
      )}

      {/* CTA */}
      <Section className="pt-0">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-600/25 via-ink-800 to-ink-900 p-8 text-center sm:p-14">
          <div className="absolute inset-0 grid-backdrop opacity-30" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Bring your idea. We&apos;ll bring the room.
            </h2>
            <p className="mt-3 text-[15px] text-slate-300">
              Join {stats?.teams ? `${stats.teams}+ teams` : 'students from across Province 1'} at {hackathon?.name || 'our next hackathon'} — or
              start smaller with a workshop this week.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button to="/signup" size="lg">
                Create your account
              </Button>
              <Button to="/contact" variant="secondary" size="lg">
                Talk to the club
              </Button>
            </div>
            <p className="mt-5 text-xs text-slate-500">Open to students aged 15–22 · Itahari, Nepal</p>
          </div>
        </div>
      </Section>
    </>
  );
}
