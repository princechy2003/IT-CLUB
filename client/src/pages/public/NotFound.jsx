import { Link } from 'react-router-dom';
import { Home, LifeBuoy } from 'lucide-react';
import Button from '../../components/ui/Button';

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center text-center">
      <p className="font-display text-7xl font-bold text-gradient sm:text-8xl">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">This page took an unplanned sprint</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
        The link may be broken, or the page moved. Try the homepage, or check what the club is running right now.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button to="/" icon={Home}>
          Back home
        </Button>
        <Button to="/contact" variant="secondary" icon={LifeBuoy}>
          Report a broken link
        </Button>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-slate-500">
        {[
          ['Hackfest', '/hackfest'],
          ['Events', '/events'],
          ['Leaderboard', '/leaderboard'],
          ['Register', '/register'],
        ].map(([label, to]) => (
          <Link key={to} to={to} className="hover:text-brand-200">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
