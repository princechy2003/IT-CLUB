import { useEffect, useState } from 'react';
import { useMeta } from '../../hooks/useMeta';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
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
import Modal from '../../components/ui/Modal';
import AnnouncementList from '../../components/AnnouncementList';
import { Section, SectionHeading, Reveal } from '../../components/layout/Section';
import { CardGridSkeleton, PageLoader } from '../../components/ui/Feedback';
import useHackathon from '../../hooks/useHackathon';
import { visibleItems, wingLogoFor } from '../../utils/constants';
import useCountdown from '../../hooks/useCountdown';
import useCountUp from '../../hooks/useCountUp';
import eventApi from '../../services/eventApi';
import hackApi from '../../services/hackApi';
import { formatDate } from '../../utils/formatters';
import { DEMO_IMAGES, demoImage } from '../../utils/demoImages';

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
  {
    title: 'KITC Hackfest',
    caption: '36 hours, 42 teams and one very crowded lab.',
    date: 'Nov 2025',
    image_url: DEMO_IMAGES.moments[0],
  },
  {
    title: 'React bootcamp',
    caption: 'Four weekends of building, shipping and code review.',
    date: 'Aug 2025',
    image_url: DEMO_IMAGES.moments[1],
  },
  {
    title: 'Open source sprint',
    caption: 'First pull requests merged by first-year students.',
    date: 'Jun 2025',
    image_url: DEMO_IMAGES.moments[2],
  },
];

// Event wings — the club's flagship events, each with its own colour, mark and crowd.
const WING_TONES = {
  green: { bg: 'from-brand-500/30 via-brand-500/14 to-brand-500/[0.06]' },
  navy: { bg: 'from-accent-400/25 via-accent-400/12 to-accent-400/[0.05]' },
  coral: { bg: 'from-red-500/25 via-red-500/10 to-red-500/[0.04]' },
  crimson: { bg: 'from-red-500/30 via-red-500/14 to-red-500/[0.05]' },
  amber: { bg: 'from-amber-400/30 via-amber-400/12 to-amber-400/[0.05]' },
  violet: { bg: 'from-violet-500/30 via-violet-500/14 to-violet-500/[0.05]' },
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
    image_url: DEMO_IMAGES.wings[0],
  },
  {
    name: 'KITC Graphic Design Jam',
    label: 'Design sprint',
    description:
      'A one-day jam for branding, UI and poster design — teams get a brief in the morning and pitch to working designers at dusk.',
    href: '/events',
    tone: 'navy',
    logo: 'midnight',
    image_url: DEMO_IMAGES.wings[1],
  },
  {
    name: 'KITC Code Sprint',
    label: 'Coding contest',
    description:
      'Timed problem sets, a live leaderboard and questions set by seniors who have been through the same interviews.',
    href: '/events',
    tone: 'green',
    logo: 'forest',
    image_url: DEMO_IMAGES.wings[2],
  },
  {
    name: 'KITC Build Bootcamp',
    label: 'Workshop series',
    description:
      'Four weekends of hands-on web, data and AI workshops. You leave with a project you can show, not just notes.',
    href: '/programs',
    tone: 'violet',
    logo: 'royal',
    image_url: DEMO_IMAGES.wings[3],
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
      <div className="font-display text-2xl font-bold tabular-nums text-[#ffffff]">{display}</div>
      <div className="mt-0.5 text-[11px] uppercase tracking-wider text-[#B7D0DC]">{stat.label}</div>
    </div>
  );
}

const marqueeWords = ['Code', 'Create', 'Conquer', 'React', 'Node.js', 'MySQL', 'Design', 'AI', 'Open Source', 'Hackfest'];

// --- NEW: Feature section moved below the hero ---
const FeatureSection = ({ title, eyebrow, description, action, children }) => (
  <Section className="pt-0">
    <SectionHeading eyebrow={eyebrow} title={title} description={description} action={action} />
    <div className="pt-4">{children}</div>
  </Section>
);

// --- NEW: Full-screen hero image background ---
const FullScreenHero = ({
  title,
  subtitle,
  bgClass,
  overlayClass,
  ctaText,
  ctaLink,
  statsToShow = [],
  settings,
  featured,
  achievers = [],
  spotlight,
  setSpotlight,
  hackathon,
  kickoff,
}) => (
  <div
    className={cn('relative overflow-hidden', bgClass)}
    style={{
      backgroundImage: `linear-gradient(120deg, rgba(6,32,46,0.94), rgba(8,58,82,0.72) 55%, rgba(4,28,42,0.95)), url('${settings?.hero_image || '/brand/hero-campus.jpg'}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }}
  >
    <div className="absolute inset-0 grid-backdrop opacity-40" aria-hidden="true" />
    <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-brand-500/25 blur-[120px]" aria-hidden="true" />
    <div className="pointer-events-none absolute -right-24 top-40 h-72 w-72 rounded-full bg-accent-500/15 blur-[120px]" aria-hidden="true" />
    <div
      className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-y-1/3 rounded-full bg-amber-400/10 blur-[130px] motion-safe:animate-float"
      aria-hidden="true"
    />
    <img
      src="/brand/kitc-mark.png"
      alt="KITC — Kasturi IT Club logo"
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
          <span className="h-8 w-px bg-[#ffffff]/25" aria-hidden="true" />
          <span className="leading-tight">
            <span className="block font-display text-[13px] font-bold tracking-tight text-[#ffffff]">KITC — Kasturi IT Club</span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9FC0CF]">Itahari, Nepal</span>
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ffffff]/25 bg-[#ffffff]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#EAF6FB]">
            <GraduationCap size={12} /> Kasturi College · Itahari
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffffff]/20 px-3 py-1 text-[11px] font-medium text-[#CFE3EC]">
            <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-lime-400" /> {statsToShow[0]?.value || '180+'} members building
          </span>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-5 max-w-2xl font-display text-[2.25rem] font-bold leading-[1.08] tracking-tight text-[#ffffff] sm:text-[3.4rem]"
        >
          {title || 'The student tech community of Kasturi College.'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-[#D6E7EF] sm:text-[17px]"
        >
          {subtitle || 'KITC is where students in Itahari learn to build — through hands-on programs, peer mentorship and the biggest student hackathon in eastern Nepal.'}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Button to="/signup" size="lg">Join the club <ArrowRight size={17} /></Button>
          <Button to="/programs" variant="secondary" size="lg" className="!border-[#ffffff]/30 !bg-[#ffffff]/10 !text-[#ffffff] hover:!bg-[#ffffff]/20">Explore our programs</Button>
        </motion.div>

        <div className="mt-9 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
          {statsToShow.slice(0, 4).map((stat) => (
            <HeroStat key={stat.label} stat={stat} />
          ))}
        </div>

        {/* Three-click rule */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="mt-9 max-w-xl border-t border-white/[0.07] pt-6"
        >
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A9C7D6]">
            <MousePointerClick size={12} className="text-[#7FD4B0]" /> Start in three clicks
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {QUICK_STARTS.map((item, index) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-center gap-2.5 rounded-xl border border-[#ffffff]/15 bg-[#0b2233]/45 px-3 py-2.5 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#7fd4b0]/50 hover:bg-[#0b2233]/70"
              >
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#ffffff]/15 font-mono text-[10px] font-semibold text-[#EAF6FB]">{index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-[#ffffff]">{item.label}</span>
                <ArrowUpRight size={13} className="shrink-0 text-[#A9C7D6] transition group-hover:text-[#7FD4B0]" />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Student spotlight */}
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
                <Avatar
                  name={featured.name}
                  src={featured.photo_url || demoImage(DEMO_IMAGES.team, spotlight)}
                  size="lg"
                />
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
                  className={`h-1.5 flex-1 rounded-full transition ${index === spotlight % achievers.length ? 'bg-brand-400' : 'bg-white/10 hover:bg-white/20'}`}
                />
              ))}
            </div>
          )}

          <p className="mt-3 text-[11px] text-slate-500">
            {achievers.length} student stories from the club · <span className="text-brand-300">Kasturi College</span>
          </p>
        </div>

        {/* Countdown */}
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
            <ArrowUpRight size={14} className="shrink-0 text-red-300 transition group-hover:translate-x-0.5" />
          </Link>
        )}
      </motion.div>
    </div>

    {/* CTA overlay on hero */}
    <Section className="pt-0">
      <div className="relative overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-600/25 via-ink-800 to-ink-900 p-8 text-center sm:p-14">
        <div className="absolute inset-0 grid-backdrop opacity-30" aria-hidden="true" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">{ctaText || 'Join the club.'}</h2>
          <p className="mt-3 text-[15px] text-slate-300">Bring your idea — we'll bring the room, the mentors and the people who will build it with you.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button to={ctaLink || '/signup'} size="lg">Create your account</Button>
            <Button to="/programs" variant="secondary" size="lg">See what we run</Button>
          </div>
          <p className="mt-5 text-xs text-slate-500">Open to students aged 15–22 · Itahari, Nepal</p>
        </div>
      </div>
    </Section>
  </div>
);

export default function Home() {
  useMeta();
  const { hackathon, stats, settings, loading } = useHackathon();
  const kickoff = useCountdown(hackathon?.start_at);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [activeMoment, setActiveMoment] = useState(null);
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

  const achievers = visibleItems(settings?.achievers, FALLBACK_ACHIEVERS);
  const projects = visibleItems(settings?.projects);
  const moments = visibleItems(settings?.moments, FALLBACK_MOMENTS);
  const wings = visibleItems(settings?.wings, FALLBACK_WINGS);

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
      {/* Full-screen hero with navy-blue CTA overlay */}
      <FullScreenHero
        title={settings?.hero_title || 'The student tech community of Kasturi College.'}
        subtitle={settings?.hero_subtitle || 'KITC is where students in Itahari learn to build — through hands-on programs, peer mentorship and the biggest student hackathon in eastern Nepal.'}
        bgClass="bg-gradient-to-br from-navy-600 via-navy-500 to-navy-800"
        overlayClass=""
        ctaText="Join the club."
        ctaLink="/signup"
        statsToShow={statsToShow}
        settings={settings}
        featured={featured}
        achievers={achievers}
        spotlight={spotlight}
        setSpotlight={setSpotlight}
        hackathon={hackathon}
        kickoff={kickoff}
      />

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
      {wings.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow="Our wings"
            title="Choose your event"
            description="KITC runs a family of events through the year — each with its own crowd, its own judges and its own kind of fun. Every wing is organised by students, for students."
            action={<Button to="/events" variant="ghost" size="sm">All events <ArrowRight size={15} /></Button>}
          />
          <div className="mx-auto grid w-full max-w-6xl gap-5 sm:gap-6 lg:grid-cols-2">
            {wings.map((wing, index) => {
              const tone = WING_TONES[wing.tone] || WING_TONES.green;
              return (
                <Reveal key={`${wing.name}-${index}`} delay={index * 0.05} className="h-full">
                  <Link
                    to={wing.href || '/events'}
                    className="group relative flex h-full min-h-[260px] overflow-hidden rounded-[28px] border border-white/10 bg-ink-900 shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-brand-500/30 hover:shadow-glow"
                  >
                    <div className={cn('absolute inset-0 bg-gradient-to-br', tone.bg)} aria-hidden="true" />
                    <img
                      src={wing.image_url || demoImage(DEMO_IMAGES.wings, index)}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      loading="lazy"
                    />

                    <img
                      src={wingLogoFor(wing)}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 hidden h-60 w-60 -translate-y-1/2 object-contain opacity-90 transition duration-700 group-hover:scale-105 sm:block"
                      loading="lazy"
                    />

                    <div
                      className="absolute inset-0 bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/95 to-[#FFFFFF]/70 sm:via-[#FFFFFF]/80 sm:to-transparent"
                      aria-hidden="true"
                    />

                    <div className="relative flex w-full max-w-full flex-col p-6 sm:max-w-[68%] sm:p-7">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-brand-500/15 bg-[#FFFFFF] shadow-panel">
                          <img src={wingLogoFor(wing)} alt="" className="h-7 w-7 object-contain" loading="lazy" />
                        </span>
                        <span className="inline-flex items-center rounded-full border border-brand-500/25 bg-[#FFFFFF]/90 px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-brand-600 backdrop-blur">
                          {wing.label || 'Event'}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-xl font-bold leading-tight tracking-tight text-white sm:text-[1.35rem]">
                        {wing.name}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-slate-400">
                        {wing.description}
                      </p>

                      <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-onbrand shadow-[0_10px_24px_-14px_rgba(0,104,55,0.8)] transition group-hover:gap-3 group-hover:bg-brand-600">
                        Explore <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </Section>
      )}

      {/* Feature section: built-at KITC projects */}
      <FeatureSection
        title="Built at KITC"
        eyebrow="Projects our members shipped"
        description="Hackathon sprints, build nights and weekend ideas that turned into working products."
        action={<Button to="/projects" variant="ghost" size="sm">All projects <ArrowRight size={15} /></Button>}
      >
        {projects.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            {projects.slice(0, 3).map((project, index) => (
              <Reveal key={`${project.title}-${index}`} delay={index * 0.05}>
                <Link to="/projects" className="group panel panel-hover flex h-full flex-col overflow-hidden">
                  <div className="relative h-32 overflow-hidden border-b border-white/[0.06]">
                    <img
                      src={project.cover_url || demoImage(DEMO_IMAGES.projects, index)}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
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
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </FeatureSection>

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
                {(settings?.mission || 'To make world-class technology skills accessible to every student in Itahari — and to turn curiosity into shipped products.')
                  .split('\n\n')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                  ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to="/about">Meet the club</Button>
                <Button to="/contact" variant="secondary">Partner with us</Button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">Based at</p>
              <p className="mt-1.5 flex items-start gap-2 text-[13px] text-slate-300">
                <MapPin size={15} className="mt-0.5 shrink-0 text-brand-400" /> {settings?.address || 'Kasturi College, Itahari-6, Sunsari, Nepal'}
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
      {(contentLoading || events.length > 0) && (
        <Section className="pt-0">
          <SectionHeading
            eyebrow="On the calendar"
            title="Upcoming programs"
            description="Open to students from every campus in Itahari."
            action={<Button to="/events" variant="ghost" size="sm">Full calendar <ArrowRight size={15} /></Button>}
          />
          {contentLoading ? (
            <div role="status" aria-label="Loading events">
              <CardGridSkeleton count={3} />
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </Section>
      )}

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
                  <Button to="/register" variant="secondary">Register a team</Button>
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
                <figure className="panel panel-hover group relative h-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setActiveMoment(moment)}
                    aria-label={`Open ${moment.title}`}
                    className="absolute inset-0 z-10 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                  />
                  <div className="relative h-44 overflow-hidden bg-gradient-to-br from-brand-500/20 via-ink-700 to-accent-500/10">
                    <img
                      src={moment.image_url || demoImage(DEMO_IMAGES.moments, index)}
                      alt={moment.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-semibold text-white">{moment.title}</h3>
                      {moment.date && <span className="shrink-0 text-[11px] text-slate-500">{moment.date}</span>}
                    </div>
                    {moment.caption && <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{moment.caption}</p>}
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-brand-600 transition group-hover:gap-2">
                      View moment <ArrowUpRight size={13} />
                    </span>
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
              No auditions, no gatekeeping — just students who keep building after the class ends. Seniors mentor juniors, alumni come back to judge, and nobody ships alone.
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
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-300">"{testimonial.quote}"</p>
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
                  Half of our members wrote their first line of code with KITC. Join a beginner workshop — no experience, no laptop of your own required.
                </p>
              </div>
              <Button to="/events" variant="outline" className="mt-5">Find a beginner session</Button>
            </div>
          </div>
        </Section>
      )}

      {/* Moment detail — every card opens so visitors can read the full story */}
      <Modal
        open={Boolean(activeMoment)}
        onClose={() => setActiveMoment(null)}
        title={activeMoment?.title || 'Moment'}
        description={activeMoment?.date || undefined}
        size="lg"
      >
        {activeMoment && (
          <div className="space-y-4">
            <img
              src={
                activeMoment.image_url ||
                demoImage(DEMO_IMAGES.moments, moments.indexOf(activeMoment))
              }
              alt={activeMoment.title}
              className="max-h-80 w-full rounded-xl border border-white/10 object-cover"
            />
            {activeMoment.caption && (
              <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-slate-300">
                {activeMoment.caption}
              </p>
            )}
            <div className="flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
              <Button to="/events" variant="secondary" size="sm">
                Upcoming events
              </Button>
              <Button to="/projects" variant="secondary" size="sm">
                Projects we shipped
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* CTA - moved below hero in original position */}
      <Section className="pt-0">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-600/25 via-ink-800 to-ink-900 p-8 text-center sm:p-14">
          <div className="absolute inset-0 grid-backdrop opacity-30" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Join the club.</h2>
            <p className="mt-3 text-[15px] text-slate-300">Bring your idea — we'll bring the room, the mentors and the people who will build it with you.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button to="/signup" size="lg">Create your account</Button>
              <Button to="/programs" variant="secondary" size="lg">See what we run</Button>
            </div>
            <p className="mt-5 text-xs text-slate-500">Open to students aged 15–22 · Itahari, Nepal</p>
          </div>
        </div>
      </Section>
    </>
  );
}