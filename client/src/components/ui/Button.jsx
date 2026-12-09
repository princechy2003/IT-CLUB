import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import cn from '../../utils/cn';

const variants = {
  primary:
    'bg-brand-500 text-onbrand shadow-[0_10px_26px_-14px_rgba(0,104,55,0.9)] hover:bg-brand-400 active:bg-brand-600',
  secondary: 'bg-white/[0.06] text-slate-100 border border-white/10 hover:bg-white/[0.1]',
  outline: 'border border-brand-500/40 text-brand-200 hover:bg-brand-500/10',
  ghost: 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
  danger: 'bg-red-500/90 text-onbrand hover:bg-red-500',
  success: 'bg-lime-400 text-ink-950 hover:bg-lime-400/90 font-semibold',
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
