import { useEffect, useState } from 'react';
import { useMeta } from '../../hooks/useMeta';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CalendarDays,
  Code2,
  GraduationCap,
  MapPin,
  Medal,
  MousePointerClick,
  Quote,
  Rocket,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import cn from '../../utils/cn';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import EventCard from '../../components/events/EventCard';
import AnnouncementList from '../../components/AnnouncementList';
import { Section, SectionHeading, Reveal } from '../../components/layout/Section';
import { PageLoader } from '../../components/ui/Feedback';
import useHackathon from '../../hooks/useHackathon';
import { isVisible, wingLogoFor } from '../../utils/constants';
import useCountdown from '../../hooks/useCountdown';
import useCountUp from '../../hooks/useCountUp';
import eventApi from '../../services/eventApi';
import hackApi from '../../services/hackApi';
import { formatDate } from '../../utils/formatters';

const FALLBACK_ACHIEVERS = [
  {
    name: 'Aayush Tamang',
    program: 'BSc CSIT · 4th semester',
    achievement: 'Winner — KITC Hackfest with Team ByteForge',
    year: '2025',
  },
  {
    name: 'Sneha Rai',
    program: 'BBA · 2nd year',
    achievement: 'Built "Padhai" — a Nepali exam-prep app used by 900+ students',
    year: '2025',
  },
  {
    name: 'Rohan Karki',
    program: 'BCA · 6th semester',
    achievement: 'Selected for the Nepal Tech Collective student fellowship',
    year: '2024',
  },
];

const FALLBACK_MOMENTS = [
  { title: 'KITC Hackfest', caption: '36 hours, 42 teams and one very crowded lab.', date: 'Nov 2025' },
  { title: 'React bootcamp', caption: 'Four weekends of building, shipping and code review.', date: 'Aug 2025' },
  { title: 'Open source sprint', caption: 'First pull requests merged by first-year students.', date: 'Jun 2025' },
];

// Event wings — the club's flagship events, each with its own colour, mark and crowd.
const WING_TONES = {
  green: { bg: 'from-brand-500/20 via-brand-500/6 to-transparent', badge: 'brand' },
  navy: { bg: 'from-accent-400/20 via-accent-400/6 to-transparent', badge: 'cyan' },
  coral: { bg: 'from-red-500/14 via-red-500/4 to-transparent', badge: 'red' },
  crimson: { bg: 'from-red-500/20 via-red-500/8 to-transparent', badge: 'red' },
  amber: { bg: 'from-amber-400/20 via-amber-400/6 to-transparent', badge: 'amber' },
  violet: { bg: 'from-violet-500/20 via-violet-500/5 to-transparent', badge: 'violet' },
};

const FALLBACK_WINGS = [
  {
    name: 'KITC Hackfest',
    label: 'Flagship hackathon',
    description:
      '36 hours, teams of four, mentors on the floor and real prize money. The biggest student hackathon in eastern Nepal.',
    href: '/hackfest',
    tone: 'crimson',
    logo: 'crimson',
  },
  {
    name: 'KITC Graphic Design Jam',
    label: 'Design sprint',
    description:
      'A one-day jam for branding, UI and poster design — teams get a brief in the morning and pitch to working designers at dusk.',
    href: '/events',
    tone: 'navy',
    logo: 'midnight',
  },
  {
    name: 'KITC Code Sprint',
    label: 'Coding contest',
    description:
      'Timed problem sets, a live leaderboard and questions set by seniors who have been through the same interviews.',
    href: '/events',
    tone: 'green',
    logo: 'forest',
  },
  {
    name: 'KITC Build Bootcamp',
    label: 'Workshop series',
    description:
      'Four weekends of hands-on web, data and AI workshops. You leave with a project you can show, not just notes.',
    href: '/programs',
    tone: 'violet',
    logo: 'royal',
  },
];

const testimonials = [
  {
    quote: 'I came in not knowing what a repository was. Two semesters later I was leading a team at Hackfest.',
    name: 'Aayush Tamang',
    detail: 'BSc CSIT, 4th semester',
  },
  {
    quote: 'KITC is the only place on campus where a management student and a CS student build the same product.',
    name: 'Sneha Rai',
    detail: 'BBA, 2nd year',
  },
];

// The three-click rule: the whole club is three numbered clicks from the hero.
const QUICK_STARTS = [
  { label: 'Find your wing', to: '/programs' },
  { label: 'Enter Hackfest', to: '/hackfest' },
  { label: 'Meet the club', to: '/about' },
];

function HeroStat({ stat }) {
  const { ref, display } = useCountUp(stat.value);
  return (
    <div ref={ref}>
      <div className="font-display text-2xl font-bold tabular-nums text-white">{display}</div>
      <div className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500">{stat.label}</div>
    </div>
  );
}

const marqueeWords = ['Code', 'Create', 'Conquer', 'React', 'Node.js', 'MySQL', 'Design', 'AI', 'Open Source', 'Hackfest'];

export default function Home() {
  useMeta();
  const { hackathon, stats, settings, loading } = useHackathon();
  const kickoff = useCountdown(hackathon?.start_at);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [spotlight, setSpotlight] = useState(0);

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

  // Hidden items stay in the settings JSON but must not reach the public page.
  const onlyVisible = (list, fallback) => {
    const saved = (list || []).filter(isVisible);
    return saved.length ? saved : list?.length ? [] : fallback;
  };

  const achievers = onlyVisible(settings?.achievers, FALLBACK_ACHIEVERS);
  const projects = (settings?.projects || []).filter(isVisible);
  const moments = onlyVisible(settings?.moments, FALLBACK_MOMENTS);
  const wings = onlyVisible(settings?.wings, FALLBACK_WINGS);

  useEffect(() => {
    if (achievers.length < 2) return undefined;
    const timer = setInterval(() => setSpotlight((index) => (index + 1) % achievers.length), 6000);
    return () => clearInterval(timer);
  }, [achievers.length]);

  if (loading) return <PageLoader label="Loading the club…" />;

  const featured = achievers.length ? achievers[spotlight % achievers.length] || achievers[0] : null;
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
      {/* Hero — the club, with a student spotlight */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 grid-backdrop opacity-50" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-brand-500/25 blur-[120px]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-accent-500/15 blur-[120px]" aria-hidden="true" />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-y-1/3 rounded-full bg-amber-400/10 blur-[130px] motion-safe:animate-float"
          aria-hidden="true"
        />
        <img
          src="/brand/kitc-mark.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 bottom-2 hidden h-[26rem] w-[26rem] opacity-[0.06] mix-blend-multiply lg:block"
        />

        <div className="container-page relative grid gap-14 pb-16 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/brand/kitc-mark.png"
                alt="KITC — Kasturi IT Club logo"
                width="56"
                height="56"
                className="h-14 w-14 shrink-0 object-contain"
              />
              <span className="h-8 w-px bg-brand-500/25" aria-hidden="true" />
              <span className="leading-tight">
                <span className="block font-display text-[13px] font-bold tracking-tight text-white">
                  KITC — Kasturi IT Club
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Itahari, Nepal
                </span>
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="eyebrow">
                <GraduationCap size={12} /> Kasturi College · Itahari
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-slate-400">
                <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-lime-400" />
                {statsToShow[0]?.value || '180+'} members building
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-5 max-w-2xl font-display text-[2.5rem] font-bold leading-[1.05] tracking-tight text-white sm:text-[3.4rem]"
            >
              {settings?.hero_title || 'The student tech community of Kasturi College.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-400"
            >
              {settings?.hero_subtitle ||
                'KITC is where students in Itahari learn to build — through hands-on programs, peer mentorship and the biggest student hackathon in eastern Nepal.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Button to="/signup" size="lg">
                Join the club <ArrowRight size={17} />
              </Button>
              <Button to="/programs" variant="secondary" size="lg">
                Explore our programs
              </Button>
            </motion.div>

            <div className="mt-9 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {statsToShow.slice(0, 4).map((stat) => (
                <HeroStat key={stat.label} stat={stat} />
              ))}
            </div>

            {/* Three-click rule — every wing of the club is three clicks from here. */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-9 max-w-xl border-t border-white/[0.07] pt-6"
            >
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                <MousePointerClick size={12} className="text-brand-400" /> Start in three clicks
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {QUICK_STARTS.map((item, index) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-ink-800/70 px-3 py-2.5 transition hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-glow"
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/12 font-mono text-[10px] font-semibold text-brand-300">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-white">
                      {item.label}
                    </span>
                    <ArrowUpRight
                      size={13}
                      className="shrink-0 text-slate-500 transition group-hover:text-brand-400"
                    />
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Student spotlight — our best students, front and centre */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-3 rounded-[26px] bg-gradient-to-br from-brand-500/25 via-transparent to-accent-400/20 blur-xl" aria-hidden="true" />
            <div className="panel relative overflow-hidden p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300">Student spotlight</p>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
                  <Medal size={17} />
                </span>
              </div>

              {featured && (
              <motion.div key={featured.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="mt-5 flex items-center gap-4">
                  <Avatar name={featured.name} src={featured.photo_url || undefined} size="lg" />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-xl font-bold text-white">{featured.name}</h2>
                    <p className="truncate text-[13px] text-slate-400">{featured.program}</p>
                  </div>
                </div>
                <p className="mt-4 text-[15px] leading-relaxed text-slate-300">{featured.achievement}</p>
                {featured.year && (
                  <div className="mt-4">
                    <Badge tone="lime">{featured.year}</Badge>
                  </div>
                )}
              </motion.div>
              )}

              {achievers.length > 1 && (
                <div className="mt-4 flex gap-1.5 border-t border-white/[0.07] pt-4">
                  {achievers.map((achiever, index) => (
                    <button
                      key={`${achiever.name}-${index}`}
                      type="button"
                      onClick={() => setSpotlight(index)}
                      aria-label={`Show ${achiever.name}`}
                      className={`h-1.5 flex-1 rounded-full transition ${
                        index === spotlight % achievers.length ? 'bg-brand-400' : 'bg-white/10 hover:bg-white/20'
                      }`}
                    />
                  ))}
                </div>
              )}

              <p className="mt-3 text-[11px] text-slate-500">
                {achievers.length} student stories from the club ·{' '}
                <span className="text-brand-300">Kasturi College</span>
              </p>
            </div>

            {/* Attention hook: the flagship event is counting down right now. */}
            {hackathon && !kickoff.isPast && (
              <Link
                to="/hackfest"
                className="group mt-3 flex items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 transition hover:border-red-500/45 hover:shadow-glow"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] text-slate-400">
                  <span className="font-semibold text-white">{hackathon.name}</span> kicks off in
                </span>
                <span className="shrink-0 font-mono text-[12px] font-semibold tabular-nums text-red-300">
                  {kickoff.days}d {kickoff.hours}h {kickoff.minutes}m
                </span>
                <ArrowUpRight
                  size={14}
                  className="shrink-0 text-red-300 transition group-hover:translate-x-0.5"
                />
              </Link>
            )}
          </motion.div>
        </div>
      </div>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-white/[0.06] bg-ink-900/40 py-3">
        <div className="flex w-max gap-10 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.25em] text-slate-600 motion-safe:animate-marquee">
          {Array.from({ length: 2 }).map((_, index) => (
            <span key={index} className="flex gap-10">
              {marqueeWords.map((word) => (
                <span key={word} className="flex items-center gap-10">
                  {word}
                  <span className="h-1 w-1 rounded-full bg-brand-500/60" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Event wings */}
      <Section>
        <SectionHeading
          eyebrow="Our wings"
          title="Choose your event"
          description="KITC runs a family of events through the year — each with its own crowd, its own judges and its own kind of fun. Every wing is organised by students, for students."
          action={
            <Button to="/events" variant="ghost" size="sm">
              All events <ArrowRight size={15} />
            </Button>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {wings.map((wing, index) => {
            const tone = WING_TONES[wing.tone] || WING_TONES.green;
            return (
              <Reveal key={`${wing.name}-${index}`} delay={index * 0.05}>
                <Link
                  to={wing.href || '/events'}
                  className="group panel panel-hover flex h-full flex-col overflow-hidden"
                >
                  <div className={cn('relative h-36 overflow-hidden bg-gradient-to-br', tone.bg)}>
                    {wing.image_url ? (
                      <img
                        src={wing.image_url}
                        alt={wing.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <span className="grid h-full place-items-center">
                        <img
                          src={wingLogoFor(wing)}
                          alt=""
                          className="h-[86px] w-[86px] object-contain transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      </span>
                    )}
                    <div className="absolute left-3 top-3">
                      <Badge tone={tone.badge}>{wing.label || 'Event'}</Badge>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-base font-semibold text-white">{wing.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{wing.description}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[13px] font-semibold text-brand-600 transition group-hover:gap-2">
                      Explore <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* Achievers */}
      {achievers.length > 0 && (
      <Section className="pt-0">
        <SectionHeading
          eyebrow="Student achievers"
          title="Students who make the club worth joining"
          description="Winners, builders and organisers — a few of the people KITC has backed."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {achievers.map((achiever, index) => (
            <Reveal key={`${achiever.name}-${index}`} delay={index * 0.05}>
              <div className="panel panel-hover relative h-full overflow-hidden p-6">
                <span className="absolute right-4 top-4 font-display text-4xl font-bold text-white/[0.06]">
                  {achiever.year || '00'}
                </span>
                <Avatar name={achiever.name} src={achiever.photo_url || undefined} size="lg" />
                <h3 className="mt-4 font-display text-lg font-semibold text-white">{achiever.name}</h3>
                <p className="text-[12px] text-slate-500">{achiever.program}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{achiever.achievement}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
      )}

      {/* Projects showcase */}
      {projects.length > 0 && (
        <Section className="pt-0">
          <SectionHeading
            eyebrow="Built at KITC"
            title="Projects our members shipped"
            description="Hackathon sprints, build nights and weekend ideas that turned into working products."
            action={
              <Button to="/projects" variant="ghost" size="sm">
                All projects <ArrowRight size={15} />
              </Button>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {projects.slice(0, 3).map((project, index) => (
              <Reveal key={`${project.title}-${index}`} delay={index * 0.05}>
                <Link to="/projects" className="group panel panel-hover flex h-full flex-col p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/12 text-brand-300">
                      <Code2 size={18} />
                    </span>
                    {project.year && (
                      <span className="font-mono text-[10px] text-slate-500">{project.year}</span>
                    )}
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-white">{project.title}</h3>
                  {project.team && <p className="mt-0.5 text-[11px] text-slate-500">{project.team}</p>}
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{project.summary}</p>
                  {project.stack?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-500"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[12px] font-semibold text-brand-600 transition group-hover:gap-2">
                    See the showcase <ArrowUpRight size={13} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {/* About strip */}
      <Section className="pt-0">
        <div className="panel relative overflow-hidden p-7 sm:p-10">
          <div className="absolute inset-0 grid-backdrop opacity-40" aria-hidden="true" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="eyebrow">
                <Sparkles size={12} /> About the club
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
                {settings?.tagline || 'Code. Create. Conquer.'}
              </h2>
              <div className="prose-kitc mt-4 max-w-2xl">
                {(settings?.mission ||
                  'To make world-class technology skills accessible to every student in Itahari — and to turn curiosity into shipped products.'
                )
                  .split('\n\n')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to="/about">Meet the club</Button>
                <Button to="/contact" variant="secondary">
                  Partner with us
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Based at</p>
              <p className="mt-1.5 flex items-start gap-2 text-[13px] text-slate-300">
                <MapPin size={15} className="mt-0.5 shrink-0 text-brand-400" />
                {settings?.address || 'Kasturi College, Itahari-6, Sunsari, Nepal'}
              </p>
              <div className="my-4 h-px bg-white/[0.07]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Open to</p>
              <p className="mt-1.5 text-[13px] text-slate-300">Students of every faculty, aged 15–22</p>
              <div className="my-4 h-px bg-white/[0.07]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Club email</p>
              <a
                href={`mailto:${settings?.email || 'kitc@kasturicollege.com'}`}
                className="mt-1.5 block truncate text-[13px] text-brand-300 hover:text-brand-200"
              >
                {settings?.email || 'kitc@kasturicollege.com'}
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* Upcoming programs */}
      <Section className="pt-0">
        <SectionHeading
          eyebrow="On the calendar"
          title="Upcoming programs"
          description="Open to students from every campus in Itahari."
          action={
            <Button to="/events" variant="ghost" size="sm">
              Full calendar <ArrowRight size={15} />
            </Button>
          }
        />
        {contentLoading ? (
          <PageLoader label="Loading events…" />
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
          <div className="relative overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-600/25 via-ink-800 to-ink-900 p-7 sm:p-10">
            <div className="absolute inset-0 grid-backdrop opacity-30" aria-hidden="true" />
            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <Badge tone="brand" dot>
                  {hackathon.status === 'live' ? 'Registration open' : 'Flagship hackathon'}
                </Badge>
                <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
                  {hackathon.name} · {hackathon.edition}
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-300">{hackathon.tagline}</p>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={14} className="text-brand-300" /> {formatDate(hackathon.start_at)}
                  </span>
                  <span className="flex items-center gap-2">
                    <Zap size={14} className="text-lime-400" /> {hackathon.venue || 'Kasturi College'}
                  </span>
                  <span className="flex items-center gap-2">
                    <Trophy size={14} className="text-amber-300" /> {hackathon.prize_pool} prize pool
                  </span>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button to="/hackfest">Explore the hackathon</Button>
                  <Button to="/register" variant="secondary">
                    Register a team
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                {[
                  ['Teams', stats?.teams ?? '—'],
                  ['Approved', stats?.approvedTeams ?? '—'],
                  ['Projects', stats?.submissions ?? '—'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <div className="font-display text-xl font-bold text-white">{value}</div>
                    <div className="text-[10px] uppercase tracking-[0.14em] text-slate-400">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* Moments */}
      {moments.length > 0 && (
      <Section className="pt-0">
        <SectionHeading
          eyebrow="Life at KITC"
          title="Moments from the club"
          description="Hackathon nights, demo days, workshops and the people who show up."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {moments.slice(0, 6).map((moment, index) => (
            <Reveal key={`${moment.title}-${index}`} delay={index * 0.05}>
              <figure className="panel panel-hover group h-full overflow-hidden">
                <div className="relative h-44 overflow-hidden bg-gradient-to-br from-brand-500/20 via-ink-700 to-accent-500/10">
                  {moment.image_url ? (
                    <img
                      src={moment.image_url}
                      alt={moment.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 grid-backdrop opacity-70" aria-hidden="true" />
                      <span className="relative grid h-full place-items-center text-white/15">
                        <Camera size={38} />
                      </span>
                    </>
                  )}
                </div>
                <figcaption className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-white">{moment.title}</h3>
                    {moment.date && <span className="shrink-0 text-[11px] text-slate-500">{moment.date}</span>}
                  </div>
                  {moment.caption && <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{moment.caption}</p>}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Section>
      )}

      {/* Why KITC */}
      <Section className="pt-0">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="eyebrow">Why KITC</span>
            <h2 className="mt-4 h-section">A club students stay in</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
              No auditions, no gatekeeping — just students who keep building after the class ends. Seniors mentor
              juniors, alumni come back to judge, and nobody ships alone.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {statsToShow.slice(0, 4).map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
                  <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {testimonials.map((testimonial) => (
              <blockquote key={testimonial.name} className="panel flex h-full flex-col p-6">
                <Quote size={20} className="text-brand-400/70" />
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-300">“{testimonial.quote}”</p>
                <footer className="mt-5 border-t border-white/[0.07] pt-4">
                  <p className="text-[13px] font-semibold text-white">{testimonial.name}</p>
                  <p className="text-[11px] text-slate-500">{testimonial.detail}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </Section>

      {/* Notices */}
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
                  Half of our members wrote their first line of code with KITC. Join a beginner workshop — no
                  experience, no laptop of your own required.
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
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Join the club.</h2>
            <p className="mt-3 text-[15px] text-slate-300">
              Bring your idea — we&apos;ll bring the room, the mentors and the people who will build it with you.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button to="/signup" size="lg">
                Create your account
              </Button>
              <Button to="/programs" variant="secondary" size="lg">
                See what we run
              </Button>
            </div>
            <p className="mt-5 text-xs text-slate-500">Open to students aged 15–22 · Itahari, Nepal</p>
          </div>
        </div>
      </Section>
    </>
  );
}
