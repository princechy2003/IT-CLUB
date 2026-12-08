import { Link } from 'react-router-dom';
import { Github, Instagram, Facebook, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import Logo from './Logo';
import useHackathon from '../../hooks/useHackathon';
import { NAV_LINKS } from '../../utils/constants';
import NewsletterSignup from '../ui/NewsletterSignup';

const socialIcons = { github: Github, instagram: Instagram, facebook: Facebook, linkedin: Linkedin, youtube: Youtube };

// The footer repeats only the pages the navbar does not cover elsewhere in the
// footer: home is the logo link, leaderboard lives under "Get involved".
const FOOTER_EXPLORE = ['/about', '/team', '/programs', '/hackfest', '/projects', '/contact', '/code-of-conduct', '/rules-rubric'];

export default function Footer() {
  const { settings, clubName, tagline } = useHackathon();
  const socials = settings?.socials || {};

  return (
    <footer className="mt-24 border-t border-white/[0.07] bg-ink-950">
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
            {clubName} — the student-led technology community of Kasturi College, Itahari.
            <span className="mt-2 block font-display text-brand-200">{tagline}</span>
          </p>
          <div className="mt-5 flex gap-2">
            {Object.entries(socialIcons).map(([key, Icon]) => {
              const href = socials[key];
              if (!href) return null;
              return (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={key}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-400 transition hover:border-brand-500/40 hover:text-brand-200"
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
          <div className="mt-5">
            <p className="mb-2 text-xs text-slate-500">Stay updated</p>
            <NewsletterSignup compact />
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV_LINKS.filter((link) => FOOTER_EXPLORE.includes(link.to)).map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-slate-500 transition hover:text-brand-200">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">Get involved</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/register" className="text-slate-500 transition hover:text-brand-200">
                Register a team
              </Link>
            </li>
            <li>
              <Link to="/signup" className="text-slate-500 transition hover:text-brand-200">
                Create an account
              </Link>
            </li>
            <li>
              <Link to="/events" className="text-slate-500 transition hover:text-brand-200">
                Upcoming events
              </Link>
            </li>
            <li>
              <Link to="/leaderboard" className="text-slate-500 transition hover:text-brand-200">
                Live leaderboard
              </Link>
            </li>
            <li>
              <Link to="/team-finder" className="text-slate-500 transition hover:text-brand-200">
                Team finder
              </Link>
            </li>
            <li>
              <Link to="/member-directory" className="text-slate-500 transition hover:text-brand-200">
                Member directory
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="text-slate-500 transition hover:text-brand-200">
                Admin login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">Reach us</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-500">
            <li className="flex gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" />
              {settings?.address || 'Kasturi College, Itahari-6, Sunsari, Nepal'}
            </li>
            <li className="flex gap-2.5">
              <Mail size={16} className="mt-0.5 shrink-0 text-brand-400" />
              <a href={`mailto:${settings?.email || 'kitc@kasturicollege.com'}`} className="hover:text-brand-200">
                {settings?.email || 'kitc@kasturicollege.com'}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Phone size={16} className="mt-0.5 shrink-0 text-brand-400" />
              {settings?.phone || '+977 9800000000'}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-600 sm:flex-row">
          <p>© {new Date().getFullYear()} KITC — Kasturi IT Club. All rights reserved.</p>
          <p className="font-mono text-[11px]">Built by students, for students.</p>
        </div>
      </div>
    </footer>
  );
}
