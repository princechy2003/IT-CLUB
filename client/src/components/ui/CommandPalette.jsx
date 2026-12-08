import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Code2,
  CornerDownLeft,
  DollarSign,
  Home as HomeIcon,
  Info,
  LayoutDashboard,
  Mail,
  Scale,
  Search,
  Shield,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { NAV_LINKS } from '../../utils/constants';
import cn from '../../utils/cn';

const PAGE_ICONS = {
  '/': HomeIcon,
  '/about': Info,
  '/team': Users,
  '/programs': Sparkles,
  '/hackfest': Trophy,
  '/projects': Code2,
  '/leaderboard': Users,
  '/contact': Mail,
  '/code-of-conduct': Shield,
  '/rules-rubric': Scale,
  '/sponsor-packages': DollarSign,
  '/past-editions': Award,
  '/team-finder': UserPlus,
  '/member-directory': Users,
};

/**
 * Site-wide quick search (⌘K / Ctrl+K), so any page or action is one keystroke
 * and one Enter away — no digging through menus.
 */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'judge' ? '/judge' : '/dashboard';

  const items = useMemo(() => {
    const pages = NAV_LINKS.map((link) => ({
      group: 'Pages',
      label: link.label,
      hint: `Go to ${link.label.toLowerCase()}`,
      to: link.to,
      icon: PAGE_ICONS[link.to] || ArrowRight,
    }));

    const actions = [
      {
        group: 'Actions',
        label: 'Register a team',
        hint: 'Sign a team up for KITC Hackfest',
        to: '/register',
        icon: Trophy,
      },
      {
        group: 'Actions',
        label: 'Upcoming events',
        hint: 'Workshops, jams and contests',
        to: '/events',
        icon: CalendarDays,
      },
      {
        group: 'Actions',
        label: 'Create an account',
        hint: 'Join the club with your email',
        to: '/signup',
        icon: UserPlus,
      },
      isAuthenticated
        ? {
            group: 'Actions',
            label: 'Open my dashboard',
            hint: user?.role === 'admin' ? 'Admin console' : 'Your teams and submissions',
            to: dashboardPath,
            icon: LayoutDashboard,
          }
        : {
            group: 'Actions',
            label: 'Sign in',
            hint: 'Access your teams and submissions',
            to: '/login',
            icon: Users,
          },
    ];

    return [...pages, ...actions];
  }, [dashboardPath, isAuthenticated, user?.role]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q
      ? items.filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(q))
      : items;
    return matches.map((item, index) => ({ ...item, index }));
  }, [items, query]);

  const openPalette = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
        return;
      }
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('kitc:command', openPalette);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('kitc:command', openPalette);
    };
  }, [openPalette]);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActive(0);
    const timer = setTimeout(() => inputRef.current?.focus(), 30);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (active > results.length - 1) setActive(0);
  }, [active, results.length]);

  const go = (to) => {
    setOpen(false);
    navigate(to);
  };

  const onInputKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => (results.length ? (index + 1) % results.length : 0));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => (results.length ? (index - 1 + results.length) % results.length : 0));
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const item = results[active];
      if (item) go(item.to);
    }
  };

  const groups = results.reduce((acc, item) => {
    const bucket = acc.find((group) => group.name === item.group);
    if (bucket) bucket.items.push(item);
    else acc.push({ name: item.group, items: [item] });
    return acc;
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
        >
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-[#0B1F33]/25 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick search"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-ink-800 shadow-card"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search size={17} className="shrink-0 text-brand-400" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKeyDown}
                placeholder="Search pages and actions…"
                aria-label="Search pages and actions"
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <kbd className="shrink-0 rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-500">
                esc
              </kbd>
            </div>

            <div className="max-h-[54vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <p className="px-3 py-10 text-center text-sm text-slate-500">
                  Nothing matches “{query}”.
                </p>
              )}

              {groups.map((group) => (
                <div key={group.name} className="mb-1 last:mb-0">
                  <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {group.name}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.index === active;
                    return (
                      <button
                        key={`${item.group}-${item.to}-${item.label}`}
                        type="button"
                        onMouseEnter={() => setActive(item.index)}
                        onClick={() => go(item.to)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                          isActive ? 'bg-brand-500/12' : 'hover:bg-white/[0.04]'
                        )}
                      >
                        <span
                          className={cn(
                            'grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition',
                            isActive
                              ? 'border-brand-500/40 bg-brand-500/10 text-brand-300'
                              : 'border-white/10 text-slate-400'
                          )}
                        >
                          <Icon size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-white">
                            {item.label}
                          </span>
                          <span className="block truncate text-[11px] text-slate-500">{item.hint}</span>
                        </span>
                        {isActive && <CornerDownLeft size={14} className="shrink-0 text-brand-400" />}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2 text-[10px] text-slate-500">
              <span>↑ ↓ to move · ↵ to open</span>
              <span className="font-mono">⌘K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
