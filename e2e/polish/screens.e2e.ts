/**
 * Every scenario of the arena in the real room: 2, 5, 9, 16 and 30 seats through the six phases, at a phone, a laptop and
 * a wall screen, light and dark, with and without motion, and on the phone in all six languages (`POLISH=full`, nightly).
 * A pull request runs the smallest usual room and the full one (5 and 30 seats), four dressings each, and the other five
 * languages on the phone where a round is open and where it is read.
 */
import { SCENARIOS } from '@fpp/table/scenarios'
import { test } from '../suite/room.ts'
import { dress, FULL, LANGUAGES, screens, speak, type Variant } from './inspect.ts'
import { stage } from './stage.ts'

const PR_SEATS = [5, 30]
const PR_SPOKEN = ['voting', 'split-reveal']

const THEMES = ['light', 'dark'] as const
const MOTIONS = ['full', 'reduced'] as const

const dressings = (container: Variant['container'], language: Variant['language']): Variant[] =>
  THEMES.flatMap((theme) => MOTIONS.map((motion) => ({ container, language, theme, motion })))

/** The matrix of one scenario, ordered by language so each is chosen once. */
function variantsOf(phase: string): readonly Variant[] {
  if (FULL)
    return LANGUAGES.flatMap((language) => [
      ...dressings('phone', language),
      ...(language === 'en' ? [...dressings('laptop', 'en'), ...dressings('wall', 'en')] : []),
    ])
  return [
    { container: 'phone', language: 'en', theme: 'light', motion: 'full' },
    { container: 'phone', language: 'en', theme: 'dark', motion: 'reduced' },
    { container: 'laptop', language: 'en', theme: 'light', motion: 'full' },
    { container: 'wall', language: 'en', theme: 'dark', motion: 'reduced' },
    ...(PR_SPOKEN.includes(phase)
      ? LANGUAGES.slice(1).map(
          (language) => ({ container: 'phone', language, theme: 'light', motion: 'full' }) as const,
        )
      : []),
  ]
}

for (const played of SCENARIOS) {
  if (!FULL && !PR_SEATS.includes(played.seats)) continue
  test(`screens: ${played.id}`, async ({ room }) => {
    const set = await stage(room, played)
    try {
      const { page } = set.viewer
      const seen = screens(page, `screens-${played.id}`)
      for (const variant of variantsOf(played.phase)) {
        await dress(page, variant)
        await speak(page, variant.language)
        await set.arm()
        await seen.look(played.id, variant)
        await set.disarm()
      }
      seen.report()
    } finally {
      set.close()
    }
  })
}
