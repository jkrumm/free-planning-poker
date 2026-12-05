import type { CSSProperties } from 'react'

/** A 250 ms wave, 400 ms turn, 500 ms gather, then one 400 ms celebration: 1,550 ms. */
export const motionVars = (seats: number): CSSProperties & Record<`--${string}`, string> => ({
  '--turn': 'var(--basalt-dur-slow) var(--basalt-ease-enter)',
  '--deal': 'var(--basalt-spring-bouncy)',
  '--gather': 'var(--basalt-spring)',
  '--arrive': 'var(--basalt-dur-base) var(--basalt-ease-enter)',
  '--hover': 'var(--basalt-dur-fast) var(--basalt-ease)',
  '--wave-step': `calc(var(--basalt-dur-base) / ${Math.max(1, seats - 1)})`,
  '--group-at': 'var(--basalt-dur-fast)',
  '--group-step': 'var(--basalt-stagger)',
  '--gather-at': 'calc(var(--basalt-dur-base) + var(--basalt-dur-slow))',
  '--celebrate-at': 'calc(var(--basalt-dur-base) * 3 + var(--basalt-dur-slow))',
  '--celebrate': 'var(--basalt-dur-slow) var(--basalt-ease-exit)',
})
