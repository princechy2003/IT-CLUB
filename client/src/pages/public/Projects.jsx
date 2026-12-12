import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Code2, Github, Globe, Rocket, Sparkles } from 'lucide-react';
import { Section, SectionHeading, Reveal } from '../../components/layout/Section';
import Button from '../../components/ui/Button';
import ProjectDetailModal from '../../components/projects/ProjectDetailModal';
import useHackathon from '../../hooks/useHackathon';
import { visibleItems } from '../../utils/constants';

const FALLBACK_PROJECTS = [
  {
    title: 'Padhai',
    summary: 'Nepali exam-prep app used by 900+ students across Sunsari.',
    team: 'Sneha Rai · Aayush Tamang',
    year: '2025',
    stack: ['React Native', 'Firebase'],
  },
  {
    title: 'Itahari Waste Map',
    summary: 'A civic reporting map for uncollected waste, built in 36 hours.',
    team: 'Team ByteForge',
    year: '2025',
    stack: ['React', 'Node.js', 'MySQL', 'Leaflet'],
  },
  {
    title: 'CodeSathi',
    summary: 'A peer review bot that comments on first-year pull requests.',
    team: 'KITC Open Source',
    year: '2025',
    stack: ['Node.js', 'GitHub API'],
  },
];

export default function Projects() {
  const { settings } = useHackathon();
  const [active, setActive] = useState(null);
  const projects = visibleItems(settings?.projects, FALLBACK_PROJECTS);

  return (
    <>
      <Section className="pb-6">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <Sparkles size={12} /> Built at KITC
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Projects that left <span className="text-gradient">the notebook.</span>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-400">
            Everything here started as a weekend idea, a hackathon sprint or a workshop assignment. Some became
            products with real users; all of them taught someone how to ship.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to="/hackfest">Build at the next Hackfest</Button>
            <Button to="/projects#start" variant="secondary">
              Start a project with us
            </Button>
          </div>
        </div>
      </Section>

      <Section className="pt-4">
        {projects.length > 0 ? (
          <SectionHeading
            eyebrow={`${projects.length} projects`}
            title="From the club to the world"
            description="Each project was built by members, most of them in their first two semesters of code."
          />
        ) : (
          <p className="panel p-8 text-center text-sm text-slate-400">
            No projects are on the site right now. Check back soon.
          </p>
        )}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal key={`${project.title}-${index}`} delay={index * 0.04}>
              <article className="panel panel-hover group flex h-full flex-col overflow-hidden">
                <div className="relative h-36 overflow-hidden border-b border-white/[0.06] bg-gradient-to-br from-brand-500/18 via-ink-700 to-accent-500/12">
                  {project.cover_url ? (
                    <img
                      src={project.cover_url}
                      alt={project.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 grid-backdrop opacity-70" aria-hidden="true" />
                      <span className="relative grid h-full place-items-center">
                        <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-ink-800/80 text-brand-300">
                          <Code2 size={22} />
                        </span>
                      </span>
                    </>
                  )}
                  {project.year && (
                    <span className="absolute right-3 top-3 rounded-full bg-ink-800/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-400">
                      {project.year}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-base font-semibold text-white">{project.title}</h2>
                  {project.team && <p className="mt-0.5 text-[11px] text-slate-500">{project.team}</p>}
                  {project.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{project.summary}</p>
                  )}

                  {project.stack?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.stack.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-500"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-4 text-[12px] font-semibold">
                    {project.demo_url && (
                      <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-brand-300 hover:text-brand-200"
                      >
                        <Globe size={13} /> Live demo
                      </a>
                    )}
                    {project.repo_url && (
                      <a
                        href={project.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200"
                      >
                        <Github size={13} /> Code
                      </a>
                    )}
                    {!project.demo_url && !project.repo_url && (
                      <span className="text-[11px] font-medium text-slate-500">Showcased at KITC</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setActive(project)}
                      className="ml-auto inline-flex items-center gap-1 text-brand-300 transition hover:text-brand-200"
                    >
                      See more <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section className="pt-0">
        <div id="start" className="relative overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-600/25 via-ink-800 to-ink-900 p-8 sm:p-12">
          <div className="absolute inset-0 grid-backdrop opacity-30" aria-hidden="true" />
          <div className="relative grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
            <div>
              <Rocket size={22} className="text-brand-300" />
              <h2 className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
                Have an idea you keep not building?
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-slate-300">
                Bring it to a build night. You get a bench, a mentor and two or three people who will argue with
                you until it works — the same way every project above started.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Button to="/signup" size="lg">
                Join the club
              </Button>
              <Button to="/events" variant="secondary" size="lg">
                Find a build night <ArrowUpRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <ProjectDetailModal project={active} onClose={() => setActive(null)} />
    </>
  );
}
