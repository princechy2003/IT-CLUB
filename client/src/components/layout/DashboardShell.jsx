import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { ChevronDown, LogOut, Menu, X } from 'lucide-react';
import Logo from './Logo';
import Avatar from '../ui/Avatar';
import useAuth from '../../hooks/useAuth';
import cn from '../../utils/cn';

export default function DashboardShell({ nav = [], title, subtitle, actions }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [openWings, setOpenWings] = useState([]);

  // Items with a `group` are folded under that wing so the sidebar stays short.
  const entries = [];
  nav.forEach((item) => {
    const last = entries[entries.length - 1];
    if (!item.group) entries.push({ type: 'link', item });
    else if (last?.type === 'group' && last.label === item.group) last.items.push(item);
    else entries.push({ type: 'group', label: item.group, items: [item] });
  });

  useEffect(() => {
    const activeGroup = nav.find(
      (item) => item.group && (location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
    )?.group;
    if (activeGroup) setOpenWings((prev) => (prev.includes(activeGroup) ? prev : [...prev, activeGroup]));
  }, [location.pathname, nav]);

  const activeItem = [...nav]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));
  const pageTitle = title || activeItem?.label || 'Dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Logo compact />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {entries.map((entry) => {
          if (entry.type === 'link' || entry.items.length === 1) {
            const item = entry.type === 'link' ? entry.item : entry.items[0];
            const Icon = Icons[item.icon] || Icons.Circle;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === nav[0]?.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition',
                    isActive
                      ? 'bg-brand-500/15 text-brand-600 ring-1 ring-inset ring-brand-500/30'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                  )
                }
              >
                <Icon size={17} />
                {item.label}
              </NavLink>
            );
          }

          const expanded = openWings.includes(entry.label);
          const hasActive = entry.items.some(
            (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
          );
          const GroupIcon = Icons[entry.items[0]?.icon] || Icons.Circle;

          return (
            <div key={entry.label}>
              <button
                type="button"
                onClick={() =>
                  setOpenWings((prev) =>
                    prev.includes(entry.label) ? prev.filter((wing) => wing !== entry.label) : [...prev, entry.label]
                  )
                }
                aria-expanded={expanded}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition',
                  hasActive ? 'text-brand-600' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                )}
              >
                <GroupIcon size={17} />
                <span className="flex-1 text-left">{entry.label}</span>
                <ChevronDown size={14} className={cn('transition-transform', expanded && 'rotate-180')} />
              </button>
              {expanded && (
                <div className="mt-1 space-y-1 border-l border-white/10 pl-3">
                  {entry.items.map((item) => {
                    const Icon = Icons[item.icon] || Icons.Circle;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === nav[0]?.to}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition',
                            isActive
                              ? 'bg-brand-500/15 text-brand-600 ring-1 ring-inset ring-brand-500/30'
                              : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
                          )
                        }
                      >
                        <Icon size={15} />
                        {item.label}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/[0.07] p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <Avatar name={user?.name} src={user?.avatar_url} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-slate-200">{user?.name}</p>
            <p className="truncate text-[11px] capitalize text-slate-500">{user?.role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ink-950">
      <aside className="hidden w-60 shrink-0 border-r border-white/[0.07] bg-ink-900/60 lg:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-[#0B1F33]/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-64 border-r border-white/10 bg-ink-900">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
            >
              <X size={18} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-lg p-2 text-slate-300 hover:bg-white/[0.06] lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={19} />
              </button>
              <div>
                <h1 className="font-display text-lg font-semibold text-white">{pageTitle}</h1>
                {subtitle && <p className="text-[13px] text-slate-500">{subtitle}</p>}
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </header>
        <div className="px-5 py-6 sm:px-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
