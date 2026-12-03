/**
 * Every duration and easing of this entry, in one file. They are basalt-ui's motion tokens, which are zero under
 * reduced motion; the entry also drops the animation itself when the person asks for reduced motion.
 */
export const MOTION = {
  /** A card turning face up. */
  flip: { duration: 'var(--basalt-dur-base)', easing: 'var(--basalt-ease-enter)' },
  /** A sweep through the occupied cards, bounded regardless of the number of seats. */
  delay: (order: number, votes: number) =>
    `calc(${order} * min(var(--basalt-stagger), var(--basalt-dur-base) / ${Math.max(1, votes - 1)}))`,
} as const
