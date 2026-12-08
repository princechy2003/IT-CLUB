import { Wallet } from 'lucide-react';
import { useMeta } from '../../hooks/useMeta';

const packages = [
  {
    tier: 'Title Sponsor',
    price: '₹5,00,000',
    benefits: ['Logo on main stage & digital assets', 'Keynote speaking (5 min)', 'Exclusive booth space', 'Logo on all certificates & merch', 'Mention in all communications', '5 VIP passes + judging privileges'],
  },
  {
    tier: 'Platinum Sponsor',
    price: '₹2,50,000',
    benefits: ['Logo on backdrop & banners', '2-min opening/closing remarks', 'Prominent booth space', 'Logo on digital communication', '3 VIP passes', 'Social media shout-out'],
  },
  {
    tier: 'Gold Sponsor',
    price: '₹1,00,000',
    benefits: ['Logo on event website & banners', 'Standard booth space', 'Logo on participant certificates', '2 VIP passes', 'Acknowledgment in opening remarks'],
  },
  {
    tier: 'Partner',
    price: '₹50,000',
    benefits: ['Logo on event website', 'Acknowledgment in newsletters', '1 VIP pass', 'Social media mention'],
  },
];

export default function SponsorPackages() {
  useMeta({ title: 'Sponsor Packages', description: 'KITC HackFest 2025 — Sponsor packages and partnership opportunities.' });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 bg-slate-950 min-h-screen">
      <div className="flex items-center gap-3 mb-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-500">
          <Wallet size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Sponsor Packages</h1>
          <p className="text-sm text-slate-400">Partner with Kasturi IT Club</p>
        </div>
      </div>

      <section className="space-y-6">
        {packages.map((pkg) => (
          <div key={pkg.tier} className="panel p-6 rounded-xl border border-slate-700/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl font-display font-bold text-cyan-400">{pkg.tier}</span>
            </div>
            <p className="text-3xl font-display font-bold text-white mt-2">{pkg.price}</p>
            <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
              {pkg.benefits.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Why Sponsor KITC?</h2>
        <p className="mb-4 text-sm text-slate-400">
          Interested in sponsoring? Email <a href="mailto:sponsor@kitc.kasturicollege.com" className="text-cyan-400 hover:underline">sponsor@kitc.kasturicollege.com</a>
        </p>
      </section>
    </div>
  );
}