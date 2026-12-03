/**
 * Every duration and easing of this entry, in one file. They are basalt-ui's motion tokens, which are zero under
 * reduced motion; the entry also drops the animation itself when the person asks for reduced motion.
 */
export const MOTION = {
  /** A message arriving: it rises into its row. */
  arrive: { duration: 'var(--basalt-dur-base)', easing: 'var(--basalt-ease-enter)' },
  /** A vote landing as a face-down message. */
  send: { duration: 'var(--basalt-dur-fast)', easing: 'var(--basalt-ease-enter)' },
  /** A bar of the spread growing to its share. */
  grow: { duration: 'var(--basalt-dur-slow)', easing: 'var(--basalt-ease-enter)' },
  /** Between two messages arriving; scaled down for a large room so 30 seats finish as fast as 6. */
  stagger: (seats: number) => `${Math.round(Math.min(40, 240 / Math.max(1, seats)))}ms`,
  /** The spread begins once the messages are in. */
  spreadDelay: '120ms',
} as const
