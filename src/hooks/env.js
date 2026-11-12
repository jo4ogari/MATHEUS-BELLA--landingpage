// Checagens de ambiente usadas em vários lugares.
const mq = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches

export const prefersReducedMotion = () => mq('(prefers-reduced-motion: reduce)')
/** Desktop de verdade: mouse com hover e ponteiro preciso. */
export const isFinePointer = () => mq('(hover: hover) and (pointer: fine)')
