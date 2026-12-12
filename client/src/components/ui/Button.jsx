import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import cn from '../../utils/cn';

// Soft navy glow under a primary call to action.
export const CTA_GLOW = 'shadow-[0_10px_26px_-14px_rgba(0,112,168,0.85)]';

const variants = {
  primary:
    'bg-navy-500 text-onbrand ' +
    CTA_GLOW +
    ' hover:bg-navy-600 hover:shadow-[0_12px_30px_-12px_rgba(0,112,168,0.7)] active:bg-navy-700 active:shadow-none focus-visible:ring-navy-300',
  secondary: 'bg-white/[0.06] text-slate-100 border border-white/10 hover:bg-white/[0.1] active:bg-white/[0.14]',
  outline: 'border border-brand-500/40 text-brand-200 hover:bg-brand-500/10 active:bg-brand-500/15',
  ghost: 'text-slate-300 hover:bg-white/[0.06] hover:text-white active:bg-white/[0.1]',
  danger: 'bg-red-500/90 text-onbrand hover:bg-red-500 active:bg-red-400',
  success: 'bg-lime-400 text-ink-950 hover:bg-lime-400/90 active:bg-lime-400 font-semibold',
};

const sizes = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-13 px-7 text-[15px] gap-2.5 rounded-xl py-3.5',
};

const Button = forwardRef(function Button(
  { children, variant = 'primary', size = 'md', className, loading = false, disabled, icon: Icon, to, href, type = 'button', ...props },
  ref
) {
  const classes = cn(
    'inline-flex items-center justify-center whitespace-nowrap font-medium transition duration-200 disabled:pointer-events-none disabled:opacity-50',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950',
    variants[variant],
    sizes[size],
    className
  );

  const content = (
    <>
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon ? <Icon size={16} /> : null}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button ref={ref} type={type} className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  );
});

export default Button;
