import { Link } from 'react-router-dom';
import { Compass, Flag, Heart, Rocket, Sparkles, Target, Users } from 'lucide-react';
import { Section, SectionHeading, Reveal } from '../../components/layout/Section';
import Button from '../../components/ui/Button';
import useHackathon from '../../hooks/useHackathon';

const values = [
  {
    icon: Heart,
    title: 'Open to everyone',
    body: 'No auditions, no “CS only” gatekeeping. If you are curious, you belong here — designers, writers and future founders included.',
  },
  {
    icon: Rocket,
    title: 'Ship over slides',
    body: 'We measure a semester by what members built and shipped, not by how many meetings we held.',
  },
  {
    icon: Users,
    title: 'Learn in public',
    body: 'Members present what they learned, share repos and mentor the batch below them. Knowledge compounds only when shared.',
  },
  {
    icon: Compass,
    title: 'Build for Itahari',
    body: 'Our best projects solve local problems — waste collection, school dropouts, market prices, exam prep in Nepali.',
  },
];

export default function About() {
  const { settings } = useHackathon();

  return (
    <>
      <Section className="pb-8">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <span className="eyebrow">
              <Sparkles size={12} /> About the club
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
              A student-run lab for{' '}
              <span className="text-gradient">people who make things.</span>
            </h1>
            <div className="prose-kitc mt-5 max-w-2xl">
              {(settings?.about || '').split('\n\n').filter(Boolean).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/hackfest">Join the hackathon</Button>
              <Button to="/contact" variant="secondary">
                Partner with us
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="panel p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
                <Target size={18} />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-white">Our mission</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {settings?.mission ||
                  'To make world-class technology skills accessible to every student in Itahari — and to turn curiosity into shipped products.'}
              </p>
            </div>

            <div className="panel p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime-400/10 text-lime-300">
                <Flag size={18} />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-white">By the numbers</h2>
              <div className="mt-4 grid grid-cols-2 gap-4">
                {(settings?.stats || []).map((stat) => (
                  <div key={stat.label}>
                    <div className="font-display text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section className="pt-4">
        <SectionHeading
          eyebrow="How we work"
          title="Four beliefs that shape everything"
          description="Borrowed from the best communities we have learned from, and adapted for our campus."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {values.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.06}>
              <div className="panel panel-hover h-full p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/12 text-brand-300">
                    <value.icon size={18} />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">{value.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{value.body}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section className="pt-0">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="panel p-7">
            <h2 className="font-display text-xl font-semibold text-white">Our story so far</h2>
            <ol className="mt-5 space-y-5 border-l border-white/10 pl-5">
              {[
                ['The beginning', 'A handful of second-semester students started meeting in the college computer lab to build projects nobody had assigned them.'],
                ['First Hackfest', 'The club hosted its first 24-hour hackathon with 14 teams and three borrowed projectors.'],
                ['Community growth', 'Workshops opened to neighbouring campuses, and alumni began returning as mentors and judges.'],
                ['Today', 'KITC runs a full calendar of events, a mentorship ladder and its third — and biggest — Hackfest edition.'],
              ].map(([title, body]) => (
                <li key={title} className="relative">
                  <span className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-brand-500/15" />
                  <h3 className="font-display text-sm font-semibold text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{body}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="panel relative overflow-hidden p-7">
            <div className="absolute inset-0 grid-backdrop opacity-30" aria-hidden="true" />
            <div className="relative">
              <h2 className="font-display text-xl font-semibold text-white">Meet the people behind KITC</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                KITC is run by an elected student executive team with faculty oversight from the Department of
                Computer Science at Kasturi College. Every workshop, hackathon and open-source sprint is
                organised by students, for students.
              </p>
              <div className="mt-5 space-y-3">
                {[
                  ['Faculty coordinator', 'Department of Computer Science, Kasturi College'],
                  ['Executive team', 'President · Vice President · Secretary · Treasurer'],
                  ['Functional leads', 'Technical · Design · Events · Outreach · Media'],
                ].map(([role, detail]) => (
                  <div key={role} className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
                    <p className="text-[13px] font-semibold text-slate-200">{role}</p>
                    <p className="text-xs text-slate-500">{detail}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button to="/team" variant="secondary" size="sm">
                  Meet the team
                </Button>
                <Button to="/projects" variant="ghost" size="sm">
                  See member projects
                </Button>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Want to volunteer or mentor?{' '}
                <Link to="/contact" className="text-brand-300 underline underline-offset-4">
                  Send us a message
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
