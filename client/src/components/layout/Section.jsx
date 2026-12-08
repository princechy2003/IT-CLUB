import { motion } from 'framer-motion';
import cn from '../../utils/cn';

export function Section({ children, className, id }) {
  return (
    <section id={id} className={cn('container-page py-14 sm:py-20', className)}>
      {children}
    </section>
  );
}

export function SectionHeading({ eyebrow, title, description, align = 'left', action }) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-wrap items-end justify-between gap-5',
        align === 'center' && 'flex-col items-center text-center'
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className={cn('h-section', eyebrow && 'mt-4')}>{title}</h2>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Reveal({ children, delay = 0, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default Section;
