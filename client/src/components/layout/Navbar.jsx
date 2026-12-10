import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LayoutDashboard, LogOut, Menu, Search, X } from 'lucide-react';
import Logo from './Logo';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import useAuth from '../../hooks/useAuth';
import { NAV_LINKS } from '../../utils/constants';
import cn from '../../utils/cn';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const headerRef = useRef(null);

  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  // Close the mobile menu on an outside tap, a link to the same page, or Esc.
  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'judge' ? '/judge' : '/dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-50 border-b transition-all duration-300',
        scrolled
          ? 'border-white/10 bg-ink-950/85 backdrop-blur-xl'
          : 'border-transparent bg-transparent'
      )}
    >
      <div className="container-page flex h-[68px] items-center justify-between gap-3">
        <Logo />

        <nav className="hidden items-center gap-0.5 xl:flex">
          {NAV_LINKS.filter((l) => !l.group).map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition',
                  isActive ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}

          {/* Resources dropdown */}
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium text-slate-400 transition hover:bg-white/[0.04] hover:text-slate-100"
            >
              Resources
              <ChevronDown size={14} />
            </button>
            <div className="absolute left-0 top-full mt-1 hidden w-48 overflow-hidden rounded-xl border border-white/10 bg-ink-800 p-1.5 shadow-2xl group-hover:block">
              {NAV_LINKS.filter((l) => l.group === 'Resources').map((link) => (
                <Link key={link.to} to={link.to} className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Community dropdown */}
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium text-slate-400 transition hover:bg-white/[0.04] hover:text-slate-100"
            >
              Community
              <ChevronDown size={14} />
            </button>
            <div className="absolute left-0 top-full mt-1 hidden w-48 overflow-hidden rounded-xl border border-white/10 bg-ink-800 p-1.5 shadow-2xl group-hover:block">
              {NAV_LINKS.filter((l) => l.group === 'Community').map((link) => (
                <Link key={link.to} to={link.to} className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('kitc:command'))}
            aria-label="Search the site"
            className="hidden shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[12px] text-slate-500 transition hover:border-brand-500/30 hover:text-slate-200 2xl:flex"
          >
            <Search size={14} />
            Search
            <kbd className="rounded border border-white/10 px-1 font-mono text-[10px] text-slate-500">
              ⌘K
            </kbd>
          </button>

          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-2.5 transition hover:bg-white/[0.08]"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <Avatar name={user.name} src={user.avatar_url} size="sm" />
                <span className="max-w-[110px] truncate text-[13px] font-medium text-slate-200">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown size={14} className="text-slate-500" />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-ink-800 p-1.5 shadow-2xl"
                    role="menu"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                      <span className="mt-1.5 inline-block rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-200">
                        {user.role}
                      </span>
                    </div>
                    <div className="my-1 h-px bg-white/10" />
                    <Link
                      to={dashboardPath}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white"
                      role="menuitem"
                    >
                      <LayoutDashboard size={15} /> Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-300"
                      role="menuitem"
                    >
                      <LogOut size={15} /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">
                Sign in
              </Button>
              <Button to="/signup" size="sm">
                Join KITC
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="shrink-0 rounded-lg p-2 text-slate-300 hover:bg-white/[0.06] xl:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 bg-ink-950/95 backdrop-blur-xl xl:hidden"
          >
            <div className="container-page flex flex-col gap-1 py-4">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  window.dispatchEvent(new Event('kitc:command'));
                }}
                className="mb-2 flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm text-slate-400"
              >
                <Search size={15} /> Search the site
              </button>
              {NAV_LINKS.filter((l) => !l.group).map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive ? 'bg-white/[0.07] text-white' : 'text-slate-400'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              {/* Collapsible More section for grouped pages */}
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400"
              >
                <span>More</span>
                <ChevronDown size={14} className={cn('transition-transform', moreOpen && 'rotate-180')} />
              </button>
              {moreOpen && (
                <div className="flex flex-col gap-1 pl-3">
                  {NAV_LINKS.filter((l) => l.group).map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'rounded-lg px-3 py-2.5 text-sm font-medium',
                          isActive ? 'bg-white/[0.07] text-white' : 'text-slate-400'
                        )
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </div>
              )}
              <div className="mt-3 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    <Button to={dashboardPath} variant="secondary" size="sm" onClick={() => setOpen(false)}>
                      Open dashboard
                    </Button>
                    <Button onClick={handleLogout} variant="ghost" size="sm" icon={LogOut}>
                      Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button to="/login" variant="secondary" size="sm" onClick={() => setOpen(false)}>
                      Sign in
                    </Button>
                    <Button to="/signup" size="sm" onClick={() => setOpen(false)}>
                      Join KITC
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
