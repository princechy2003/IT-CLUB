import { Link } from 'react-router-dom';
import cn from '../../utils/cn';

export default function Logo({ className, compact = false }) {
  return (
    <Link to="/" className={cn('group inline-flex items-center gap-2.5', className)} aria-label="KITC home">
      <img
        src="/brand/kitc-mark.png"
        alt=""
        width="48"
        height="48"
        className="h-11 w-11 shrink-0 object-contain transition duration-300 group-hover:scale-105"
      />
      <span className="shrink-0 whitespace-nowrap leading-none">
        <span className="block font-display text-[17px] font-bold tracking-tight text-white">KITC</span>
        {!compact && (
          <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500">
            Kasturi IT Club
          </span>
        )}
      </span>
    </Link>
  );
}
