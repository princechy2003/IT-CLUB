import { Wallet } from 'lucide-react';
import { useMeta } from '../../hooks/useMeta';
import { Section, SectionHeading } from '../../components/layout/Section';
import useHackathon from '../../hooks/useHackathon';
import { visibleItems } from '../../utils/constants';

const FALLBACK_PACKAGES = [
  {
    tier: 'Title Sponsor',
    price: '₹5,00,000',
    deadline: 'Confirm 21 days before the event',
    contact: 'kitc@kasturicollege.com',
    note: 'One title sponsor per edition. Includes the event naming lockup.',
    benefits: ['Logo on main stage & digital assets', 'Keynote speaking (5 min)', 'Exclusive booth space', 'Logo on all certificates & merch', 'Mention in all communications', '5 VIP passes + judging privileges'],
  },
  {
    tier: 'Platinum Sponsor',
    price: '₹2,50,000',
    deadline: 'Confirm 18 days before the event',
    contact: 'kitc@kasturicollege.com',
    note: 'Two platinum slots available per edition.',
    benefits: ['Logo on backdrop & banners', '2-min opening/closing remarks', 'Prominent booth space', 'Logo on digital communication', '3 VIP passes', 'Social media shout-out'],
  },
  {
    tier: 'Gold Sponsor',
    price: '₹1,00,000',
    deadline: 'Confirm 14 days before the event',
    contact: 'kitc@kasturicollege.com',
    note: 'Booth placement is first come, first served.',
    benefits: ['Logo on event website & banners', 'Standard booth space', 'Logo on participant certificates', '2 VIP passes', 'Acknowledgment in opening remarks'],
  },
  {
    tier: 'Partner',
    price: '₹50,000',
    deadline: 'Confirm 10 days before the event',
    contact: 'kitc@kasturicollege.com',
    note: 'Good fit for local businesses and community groups.',
    benefits: ['Logo on event website', 'Acknowledgment in newsletters', '1 VIP pass', 'Social media mention'],
  },
];

export default function SponsorPackages() {
  useMeta({ title: 'Sponsor Packages', description: 'KITC HackFest — Sponsor packages and partnership opportunities.' });
  const { settings } = useHackathon();
  const packages = visibleItems(settings?.packages, FALLBACK_PACKAGES);

  return (
    <Section>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300">
          <Wallet size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Sponsor Packages</h1>
          <p className="text-sm text-slate-500">Partner with Kasturi IT Club</p>
        </div>
      </div>

      {packages.length > 0 && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {packages.map((pkg, index) => (
            <div key={`${pkg.tier}-${index}`} className="panel p-6">
              <span className="font-display text-lg font-bold text-brand-300">{pkg.tier}</span>
              <p className="mt-2 font-display text-3xl font-bold text-white">{pkg.price}</p>
              {pkg.note && <p className="mt-2 text-[13px] leading-relaxed text-slate-400">{pkg.note}</p>}
              <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
                {(pkg.benefits || []).map((benefit) => (
                  <li key={benefit} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                    {benefit}
                  </li>
                ))}
              </ul>
              {(pkg.deadline || pkg.contact) && (
                <dl className="mt-4 space-y-1 border-t border-white/10 pt-3 text-[12px]">
                  {pkg.deadline && (
                    <div className="flex gap-2">
                      <dt className="text-slate-500">Deadline</dt>
                      <dd className="text-slate-300">{pkg.deadline}</dd>
                    </div>
                  )}
                  {pkg.contact && (
                    <div className="flex gap-2">
                      <dt className="text-slate-500">Contact</dt>
                      <dd>
                        <a href={`mailto:${pkg.contact}`} className="text-brand-300 hover:underline">
                          {pkg.contact}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-10">
        <SectionHeading eyebrow="Partnership" title="Why sponsor KITC?" />
        <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
          Interested in sponsoring? Email{' '}
          <a href="mailto:kitc@kasturicollege.com" className="text-brand-300 hover:underline">
            kitc@kasturicollege.com
          </a>{' '}
          and we will send the full deck.
        </p>
      </div>
    </Section>
  );
}
