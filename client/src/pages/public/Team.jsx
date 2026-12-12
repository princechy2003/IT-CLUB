import { Github, Instagram, Linkedin, Sparkles, UserPlus, Users } from 'lucide-react';
import { Section, SectionHeading, Reveal } from '../../components/layout/Section';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import useHackathon from '../../hooks/useHackathon';
import { visibleItems } from '../../utils/constants';

const FALLBACK_TEAM = [
  {
    name: 'Aayush Tamang',
    role: 'President',
    department: 'BSc CSIT · 4th semester',
    bio: 'Leads the club, hosts Hackfest and still reviews pull requests at midnight.',
  },
  {
    name: 'Rohan Karki',
    role: 'Technical lead',
    department: 'BCA · 6th semester',
    bio: 'Runs the build nights and keeps the club GitHub alive.',
  },
  {
    name: 'Sneha Rai',
    role: 'Design lead',
    department: 'BBA · 2nd year',
    bio: 'Turns briefs into posters, decks and interfaces the rest of campus copies.',
  },
];

const socials = [
  { key: 'github', label: 'GitHub', Icon: Github },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
];

const structure = [
  ['Executive team', 'President · Vice President · Secretary · Treasurer'],
  ['Functional leads', 'Technical · Design · Events · Outreach · Media'],
  ['Faculty oversight', 'Department of Computer Science, Kasturi College'],
];

export default function Team() {
  const { settings } = useHackathon();
  const members = visibleItems(settings?.team, FALLBACK_TEAM);
  const clubName = settings?.club_name || 'KITC — Kasturi IT Club';

  return (
    <>
      <Section className="pb-6">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <span className="eyebrow">
              <Users size={12} /> The organising team
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              The students behind <span className="text-gradient">every KITC event.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-400">
              {clubName} is run by an elected student team — no staff office, no agency. The same people who
              plan the hackathon also mentor the first-years, judge the jams and answer your messages.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to="/contact" icon={UserPlus}>
                Volunteer with us
              </Button>
              <Button to="/projects" variant="secondary">
                See what we built
              </Button>
            </div>
          </div>

          <div className="panel p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">How the club runs</p>
            <ul className="mt-4 space-y-3">
              {structure.map(([role, detail]) => (
                <li key={role} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
                  <p className="text-[13px] font-semibold text-slate-200">{role}</p>
                  <p className="text-xs text-slate-500">{detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section className="pt-4">
        {members.length > 0 ? (
          <SectionHeading
            eyebrow={`${members.length} organisers`}
            title="Meet the team"
            description="Say hello at the next event — every one of them joined the club without knowing anyone."
          />
        ) : (
          <p className="panel p-8 text-center text-sm text-slate-400">
            The team list is empty right now. Check back soon.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member, index) => (
            <Reveal key={`${member.name}-${index}`} delay={index * 0.04}>
              <article className="panel panel-hover flex h-full flex-col p-6">
                <div className="flex items-start gap-4">
                  {member.photo_url ? (
                    <img
                      src={member.photo_url}
                      alt={member.name}
                      className="h-14 w-14 shrink-0 rounded-2xl border border-white/10 object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <Avatar name={member.name} size="lg" />
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-semibold text-white">{member.name}</h2>
                    {member.role && (
                      <span className="mt-1 inline-flex rounded-full bg-brand-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-300">
                        {member.role}
                      </span>
                    )}
                    {member.department && (
                      <p className="mt-1.5 truncate text-[11px] text-slate-500">{member.department}</p>
                    )}
                  </div>
                </div>

                {member.bio && <p className="mt-4 text-sm leading-relaxed text-slate-400">{member.bio}</p>}

                <div className="mt-4 flex gap-2 border-t border-white/[0.07] pt-4">
                  {socials.map(({ key, label, Icon }) => {
                    const href = member[key];
                    if (!href) return null;
                    return (
                      <a
                        key={key}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${member.name} on ${label}`}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-400 transition hover:border-brand-500/40 hover:text-brand-300"
                      >
                        <Icon size={14} />
                      </a>
                    );
                  })}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section className="pt-0">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-600/25 via-ink-800 to-ink-900 p-8 sm:p-12">
          <div className="absolute inset-0 grid-backdrop opacity-30" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl text-center">
            <Sparkles className="mx-auto h-6 w-6 text-amber-400" />
            <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              Organising beats attending.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-300">
              Every semester we take on volunteers for media, logistics, design and technical support. No
              experience needed — just show up and we will teach you the rest.
            </p>
            <Button to="/contact" className="mt-6">
              Apply to volunteer
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
