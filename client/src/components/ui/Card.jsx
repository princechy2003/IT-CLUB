import cn from '../../utils/cn';

export function Card({ children, className, hover = false, ...props }) {
  return (
    <div className={cn('panel p-6', hover && 'panel-hover', className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn('mb-5 flex flex-wrap items-start justify-between gap-3', className)}>
      <div>
        <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export default Card;
