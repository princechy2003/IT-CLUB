import { Wallet, AwardStar, MapPin, Users, Gift } from 'lucide-react';
import { useMeta } from '../../hooks/useMeta';

const packages = [
  {
    tier: 'Title Sponsor',
    price: '₹5,00,000',
    benefits: [
      'Logo on main stage backdrop and all digital assets',
      'Keynote speaking slot (5 minutes)',
      'Exclusive booth space at venue',
      'Company logo on all certificates and merch',
      'Mention in all pre\u2013post event communications',
      '5 VIP passes + judging privileges',
    ],
  },
  {
    tier: 'Platinum Sponsor',
    price: '₹2,50,000',
    benefits: [
      'Logo on backdrop and digital banners',
      '2-minute opening/closing remarks',
      'Prominent booth space',
      'Logo on all digital communication',
      '3 VIP passes',
      'Social media shout-out',
    ],
  },
  {
    tier: 'Gold Sponsor',
    price: '₹1,00,000',
    benefits: [
      'Logo on event website and banners',
      'Booth space (shared or standard)',
      'Logo on participant certificates',
      '2 VIP passes',
      'Acknowledgment in opening remarks',
    ],
  },
  {
    tier: 'Partner',
    price: '₹50,000',
    benefits: [
      'Logo on event website',
      'Acknowledgment in newsletters',
      '1 VIP pass',
      'Social media mention',
    ],
  },
];

export default function SponsorPackages() {
  useMeta({ title: 'Sponsor Packages', description: 'KITC HackFest 2025 \u2014 Sponsor packages and partnership opportunities.' });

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
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl font-display font-bold text-cyan-400">{pkg.tier}</span>
            </div>
            <p className="text-3xl font-display font-bold text-white mt-2">{pkg.price}</p>
            <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
              {pkg.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Why Sponsor KITC?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-300">
          <div>
            <ul className="list-disc list-inside">
              <li>Reach 200+ tech‑savvy students from across Nepal.</li>
              <li>Align your brand with innovation, creativity, and youth talent.</li>
              <li>Direct access to participants via our post‑event community.</li>
              <li>Multiple tiers to match every budget and visibility goal.</li>
            </ul>
          </div>
          <div>
            <ul className="list-disc list-inside">
              <li>HackFest attendees are evaluated on real‑world problem solving.</li>
              <li>Your brand appears alongside industry‑leading judges and mentors.</li>
              <li>Engage with participants during the demo and awards ceremony.</li>
              <li>Be part of Nepal's premier student hackathon.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Get in Touch</h2>
        <p className="mb-4 text-sm leading-relaxed text-slate-400">
          Interested in sponsoring KITC HackFest 2025? Email us at
          <a href="mailto:sponsor@kitc.kasturicollege.com" className="text-cyan-400 hover:underline">
            sponsor@kitc.kasturicollege.com
          </a>
          or fill out the form below.
        </p>
        <form className="space-y-3">
          <div>
            <label className="block text-sm text-slate-300 mb-1">Company / Organization</label>
            <input type="text" className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-white" placeholder="Acme Corp" required />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Contact Person</label>
            <input type="text" className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-white" required />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Email</label>
            <input type="email" className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-white" required />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-1">Tier Interest</label>
            <select className="w-full rounded-xl border border-slate-600 bg-slate-900 p-3 text-white appearance-none">
              <option>Select a tier</option>
              <option>Title Sponsor (₹5,00,000)</option>
              <option>Platinum Sponsor (₹2,50,000)</option>
              <option>Gold Sponsor (₹1,00,000)</option>
              <option>Partner (₹50,000)</option>
            </select>
          </div>
          <button type="submit" className="w-full rounded-xl bg-cyan-500 py-3 font-display font-medium text-slate-900 hover:bg-cyan-400 transition">
            Send Inquiry
          </button>
        </form>
      </section>
    </div>
  );
}