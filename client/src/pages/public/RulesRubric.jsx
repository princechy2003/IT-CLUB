import { Shield, Scale, Users, Calendar, FileText, FolderDownload, History } from 'lucide-react';
import { useMeta } from '../../hooks/useMeta';

const rules = [
  {
    id: 1,
    title: 'Eligibility',
    body: 'All students currently enrolled at Kasturiba college or partner institutions are eligible. Participants must be at least 18 years old. Teams can have 2\u20134 members from mixed colleges.',
  },
  {
    id: 2,
    title: 'Originality',
    body: 'All submissions must be original work created during the hackathon. Plagiarism or use of pre-built code not clearly attributed must be disclosed. Prizes may be revoked for undisclosed third-party code.',
  },
  {
    id: 3,
    title: 'Timeline',
    body: 'Projects must be developed between the official kickoff and submission deadline. No work submitted before the kickoff will be judged. The submission deadline is strictly enforced (3 hrs before the ceremony).',
  },
  {
    id: 4,
    title: 'Presentation',
    body: 'All teams must present their project via a 5-minute demo and a submitted deck. Attendance at the demo session is mandatory for award eligibility.',
  },
  {
    id: 5,
    title: 'Code of Conduct',
    body: 'All participants must adhere to the KITC Code of Conduct. Violations may result in disqualification and/or penalties as determined by the judging panel.',
  },
  {
    id: 6,
    title: 'Hardware/Software',
    body: 'Teams may use any language, framework, or library. Pre\u2011existing templates and starter kits are allowed if substantially modified. No external APIs or services may be used without faculty/judge approval.',
  },
];

const rubricCriteria = [
  { title: 'Innovation', weight: '30%', description: 'Novelty of idea, creative problem-solving, unique approach.' },
  { title: 'Technical', weight: '25%', description: 'Code quality, architecture, use of appropriate tech, scalability.' },
  { title: 'Design', weight: '20%', description: 'UI/UX, visual polish, accessibility, user experience.' },
  { title: 'Impact', weight: '15%', description: 'How the project solves the problem, real-world applicability, benefit to community.' },
  { title: 'Presentation', weight: '10%', description: 'Clarity of demo, deck quality, effective communication of vision.' },
];

export default function RulesRubric() {
  useMeta({ title: 'Rules & Rubric', description: 'KITC HackFest 2025 \u2014 Official rules and judging rubric.' });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
          <Scale size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Rules &amp; Judging Rubric</h1>
          <p className="text-sm text-slate-400">Kasturi IT Club \u2014 HackFest 2025</p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Competition Rules</h2>
        <div className="space-y-4">
          {rules.map((r) => (
            <div key={r.id} className="panel p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl font-display text-cyan-400">{r.id}.</span>
                <div>
                  <h3 className="font-display font-medium text-white">{r.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-400">{r.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Judging Rubric</h2>
        <p className="mb-4 text-sm leading-relaxed text-slate-400">
          Projects will be evaluated by our panel of judges across five criteria. Each criterion
          carries the weight shown and scores will be averaged across all judges.
        </p>

        <div className="space-y-3">
          {rubricCriteria.map((c) => (
            <div key={c.title} className="panel p-4 flex items-start gap-3">
              <div className="flex-1">
                <h3 className="font-display font-medium text-white">{c.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{c.description}</p>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-cyan-400">{c.weight}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">How Judging Works</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm leading-relaxed text-slate-400">
          <li>Each judge independently scores every project on each criterion (0\u201310).</li>
          <li>The median score per criterion per project is calculated across all judges.</li>
          <li>The weighted total (using the weights above) determines the final ranking.</li>
          <li>In case of a tie, the project with the higher Innovation score wins.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Submission Guidelines</h2>
        <ul className="list-disc list-inside space-y-2 text-sm text-slate-400">
          <li>
            All code must be in a public or private GitHub repo (share the link at submission).
          </li>
          <li>
            A deployed demo URL is optional but encouraged. No production APIs without approval.
          </li>
          <li>
            The slide deck (PDF, max 5 slides) must be uploaded to the submission form by the deadline.
          </li>
          <li>
            Teams must be present for the live demo session; absence disqualifies from awards.
          </li>
        </ul>
      </section>
    </div>
  );
}