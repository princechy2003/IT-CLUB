import { initials } from '../../utils/formatters';
import cn from '../../utils/cn';

export default function Avatar({ name = '', src, size = 'md', className }) {
  const sizes = { sm: 'h-8 w-8 text-[11px]', md: 'h-10 w-10 text-xs', lg: 'h-14 w-14 text-sm' };

  if (src) {
    return <img src={src} alt={name} className={cn('rounded-full object-cover', sizes[size], className)} />;
  }

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500/30 to-accent-400/20 font-semibold text-brand-600 ring-1 ring-white/10',
        sizes[size],
        className
      )}
      aria-hidden="true"
    >
      {initials(name) || '?'}
    </span>
  );
}
