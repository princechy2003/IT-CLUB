/** Tiny classnames helper (no dependency needed). */
export const cn = (...classes) => classes.filter(Boolean).join(' ');

export default cn;
