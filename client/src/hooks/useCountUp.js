import { useEffect, useRef, useState } from 'react';

const parse = (value) => {
  const match = String(value ?? '').match(/^(\d+)(.*)$/);
  return match ? { target: Number(match[1]), suffix: match[2] } : null;
};

/**
 * Counts a numeric stat up from 0 the first time it scrolls into view.
 * Non-numeric values ("TBA") and reduced-motion users see the final value.
 */
export default function useCountUp(value, { duration = 1100 } = {}) {
  const parsed = parse(value);
  const [count, setCount] = useState(parsed ? 0 : null);
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!parsed || !node) return undefined;

    const reduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCount(parsed.target);
      return undefined;
    }

    let frame;
    let startedAt = null;
    const step = (now) => {
      if (startedAt === null) startedAt = now;
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setCount(Math.round(parsed.target * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          frame = requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [parsed?.target, duration]);

  return {
    ref,
    display: count === null ? value : `${count}${parsed.suffix}`,
  };
}
