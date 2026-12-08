import { motion } from 'framer-motion';
import { ArrowRight, CalendarDays, MapPin, Sparkles, Users } from 'lucide-react';
import Button from '../ui/Button';
import Countdown from '../events/Countdown';
import { formatDateRange, formatDateTime } from '../../utils/formatters';

export default function HeroBanner({ hackathon, stats }) {
  if (!hackathon) return null;

  const registrationClosed =
    !hackathon.registration_open ||
    (hackathon.registration_deadline && new Date(hackathon.registration_deadline) < new Date());

  return (
    <div className="relative overflow-hidden border-b border-white/[0.07]">
      <div className="absolute inset-0 grid-backdrop opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-500/20 blur-[100px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-accent-500/10 blur-[100px]" aria-hidden="true" />

      <div className="container-page relative grid gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-wrap items-center gap-2"
          >
            <span className="eyebrow">
              <Sparkles size={12} /> {hackathon.edition || 'Flagship event'} · {hackathon.year || new Date(hackathon.start_at).getFullYear()}
            </span>
            {hackathon.status === 'live' && <span className="eyebrow border-lime-400/30 bg-lime-400/10 text-lime-300">Live</span>}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl"
          >
            {hackathon.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mt-4 max-w-xl text-lg leading-relaxed text-slate-300"
          >
            {hackathon.tagline || 'Build something that matters, with people who care.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400"
          >
            <span className="flex items-center gap-2">
              <CalendarDays size={15} className="text-brand-400" />
              {formatDateRange(hackathon.start_at, hackathon.end_at)}
            </span>
            <span className="flex items-center gap-2">
              <MapPin size={15} className="text-brand-400" />
              {hackathon.venue}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button to={registrationClosed ? '/leaderboard' : '/register'} size="lg">
              {registrationClosed ? 'View leaderboard' : 'Register your team'}
              <ArrowRight size={17} />
            </Button>
            <Button to="/hackfest#tracks" variant="secondary" size="lg">
              Explore tracks
            </Button>
          </motion.div>

          {hackathon.registration_deadline && !registrationClosed && (
            <p className="mt-4 text-xs text-slate-500">
              Registration closes {formatDateTime(hackathon.registration_deadline)} ·{' '}
              {hackathon.registration_fee > 0 ? `NPR ${hackathon.registration_fee} per team` : 'Free for Kasturi students'}
            </p>
          )}
        </div>

        <div className="relative">
          <div className="panel relative overflow-hidden p-6 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/60 to-transparent" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Prize pool</p>
                <p className="mt-1 font-display text-3xl font-bold text-white">{hackathon.prize_pool || 'TBA'}</p>
              </div>
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-red-500/10 p-1">
                <img src="/brand/wing-crimson.png" alt="" className="h-10 w-10 object-contain" />
              </span>
            </div>

            <div className="my-5 h-px bg-white/[0.07]" />

            <Countdown target={hackathon.start_at} label="Hacking begins in" />

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-4 text-center">
              {[
                { label: 'Teams', value: stats?.teams ?? '—' },
                { label: 'Projects', value: stats?.submissions ?? '—' },
                { label: 'Judges', value: stats?.judges ?? '—' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="font-display text-xl font-bold text-white">{item.value}</div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-2 text-[11px] text-slate-500">
              <Users size={13} className="text-brand-400" />
              Teams of {hackathon.min_team_size}–{hackathon.max_team_size} · {hackathon.mode === 'online' ? 'Online' : 'On campus'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
