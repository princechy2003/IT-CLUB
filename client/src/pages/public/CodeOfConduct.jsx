import { ShieldCheck, Check, AlertTriangle } from 'lucide-react';
import { useMeta } from '../../hooks/useMeta';

const principles = [
  {
    title: 'Respect everyone',
    body: 'Treat every participant, mentor, judge, volunteer, and staff member with kindness and dignity. Harassment, discrimination, or exclusion based on gender, race, caste, religion, disability, or any other identity will not be tolerated.',
  },
  {
    title: 'Build with integrity',
    body: 'All code must be your own or properly attributed. Plagiarism, stolen ideas, or misrepresenting someone else\u2019s work is grounds for disqualification.',
  },
  {
    title: 'Collaborate fairly',
    body: 'No sabotage, theft of equipment, or intentional disruption of other teams. Help others when you can \u2014 the spirit of a hackathon is shared learning.',
  },
  {
    title: 'Stay safe',
    body: 'Follow venue rules, do not tamper with infrastructure, and report any safety concerns to the organising team immediately.',
  },
  {
    title: 'Protect privacy',
    body: 'Do not collect, store, or share personal data of other participants without explicit consent. Never share login credentials or private information.',
  },
  {
    title: 'Follow the rules',
    body: 'Abide by the hackathon rules, judging criteria, and timeline published by KITC. Violations can result in warnings, point deductions, or disqualification.',
  },
];

const consequences = [
  { level: 'Warning', detail: 'First minor infraction \u2014 verbal or written warning from the organising team.' },
  { level: 'Penalty', detail: 'Repeated or moderate infraction \u2014 point deduction, loss of submission rights, or temporary suspension.' },
  { level: 'Disqualification', detail: 'Severe or repeated violations \u2014 immediate removal from the event, revocation of prizes and certificates.' },
];

export default function CodeOfConduct() {
  useMeta({ title: 'Code of Conduct', description: 'KITC HackFest Code of Conduct — rules and expectations for participants.' });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Code of Conduct</h1>
          <p className="text-sm text-slate-400">Kasturi IT Club \u2014 HackFest</p>
        </div>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-slate-300">
        KITC HackFest is committed to providing a safe, inclusive, and productive environment
        for all participants. This Code of Conduct applies to everyone involved in the event
        \u2014 participants, mentors, judges, organisers, volunteers, and sponsors.
      </p>

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-white">Our Principles</h2>
        <div className="mt-4 space-y-4">
          {principles.map((p) => (
            <div key={p.title} className="panel p-5">
              <div className="flex items-start gap-3">
                <Check size={16} className="mt-0.5 text-lime-400" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-white">{p.title}</h3>
                  <p className="mt-1 text-sm text-slate-400">{p.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-white">Consequences</h2>
        <div className="mt-4 space-y-3">
          {consequences.map((c) => (
            <div key={c.level} className="panel flex items-start gap-3 p-4">
              <AlertTriangle size={16} className="mt-0.5 text-amber-400" />
              <div>
                <span className="font-display text-sm font-semibold text-white">{c.level}</span>
                <p className="text-sm text-slate-400">{c.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-white">Reporting</h2>
        <p className="mt-2 text-sm text-slate-400">
          If you experience or witness a violation, report it immediately to any organiser or
          via the contact form. All reports are treated confidentially. Retaliation against
          reporters is strictly prohibited.
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Emergency contact: <span className="text-white">+977 9800000000</span> or
          <span className="text-white"> kitc@kasturicollege.com</span>
        </p>
      </section>
    </div>
  );
}