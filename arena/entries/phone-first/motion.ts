/**
 * Every duration and easing of this entry, in one file. They are basalt-ui's motion tokens, which are zero under
 * reduced motion; the entry also drops the animation itself when the person asks for reduced motion.
 */
export const MOTION = {
  duration: 'var(--basalt-dur-base)',
  easing: 'var(--basalt-ease-enter)',
  /** The full wave is bounded by one base duration, even at 30 seats. */
  delay: (index: number, total: number) =>
    `calc(${index} * min(var(--basalt-stagger), var(--basalt-dur-base) / ${Math.max(1, total)}))`,
} as const
