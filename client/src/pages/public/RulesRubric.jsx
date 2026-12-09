import { Scale, Users, Calendar, FileText } from 'lucide-react';
import { useMeta } from '../../hooks/useMeta';

const rules = [
  { id: 1, title: 'Eligibility', body: 'Students enrolled at Kasturi College or partner institutions. Teams of 2–4 members from mixed colleges.' },
  { id: 2, title: 'Originality', body: 'All submissions must be original work created during the hackathon. Plagiarism or undisclosed third-party code is grounds for disqualification.' },
  { id: 3, title: 'Timeline', body: 'Projects must be developed between kickoff and submission deadline. No work before kickoff. Submission deadline strictly enforced.' },
  { id: 4, title: 'Presentation', body: 'All teams must present via 5-minute demo and submitted deck. Demo attendance mandatory for award eligibility.' },
  { id: 5, title: 'Code of Conduct', body: 'All participants must adhere to the KITC Code of Conduct. Violations may result in disqualification.' },
  { id: 6, title: 'Hardware/Software', body: 'Any language, framework, or library. Pre-existing templates allowed if substantially modified. No external APIs without approval.' },
];

const rubric = [
  { title: 'Innovation', weight: '30%', desc: 'Novelty of idea, creative problem-solving, unique approach.' },
  { title: 'Technical', weight: '25%', desc: 'Code quality, architecture, appropriate tech, scalability.' },
  { title: 'Design', weight: '20%', desc: 'UI/UX, visual polish, accessibility, user experience.' },
  { title: 'Impact', weight: '15%', desc: 'Real-world applicability, benefit to community.' },
  { title: 'Presentation', weight: '10%', desc: 'Clarity of demo, deck quality, effective communication.' },
];

export default function RulesRubric() {
  useMeta({ title: 'Rules & Rubric', description: 'KITC HackFest 2025 — Official rules and judging rubric.' });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300">
          <Scale size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Rules & Judging Rubric</h1>
          <p className="text-sm text-slate-400">Kasturi IT Club — HackFest 2025</p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Competition Rules</h2>
        <div className="space-y-4">
          {rules.map((r) => (
            <div key={r.id} className="panel p-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl font-display text-brand-300">{r.id}.</span>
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
        <p className="mb-4 text-sm text-slate-400">
          Projects evaluated across five criteria. Median score per criterion averaged across judges. Weighted total determines final ranking.
        </p>
        <div className="space-y-3">
          {rubric.map((c) => (
            <div key={c.title} className="panel p-4 flex items-center gap-3">
              <div className="flex-1">
                <h3 className="font-display font-medium text-white">{c.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{c.desc}</p>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-brand-300">{c.weight}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Submission Guidelines</h2>
        <ul className="list-disc list-inside space-y-2 text-sm text-slate-400">
          <li>Code in public/private GitHub repo (share link at submission)</li>
          <li>Deployed demo URL optional but encouraged</li>
          <li>Slide deck (PDF, max 5 slides) uploaded by deadline</li>
          <li>Teams must be present for live demo session</li>
        </ul>
      </section>
    </div>
  );
}