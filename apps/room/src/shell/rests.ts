import type { SheetSnap } from 'basalt-ui/ui/sheet'

/**
 * The least a third of the screen is worth for the result: the sheet's own head and its next step take about 140 px,
 * and what is left must hold the summary and two rows. On a 640 px phone a third holds one clipped row.
 */
const THIRD_PX = 250

/**
 * Where the Room sheet rests, by what opened it, held until it closes: the strip's outcome shows the result from a third
 * of the screen where a third holds that much and from half where it does not, the people from half, a link or a key at
 * full. basalt-ui's Sheet opens at its first point and cannot be told or asked where it rests, and has no point under a
 * third (upstream:6027): once it can, one list does for all. A phone on its side is too low for any rest but the full
 * one. A room not measured yet (`height` 0) counts as tall.
 */
export const restsOf = (entry: string, side: boolean, height: number): readonly SheetSnap[] =>
  side || (entry !== 'result' && entry !== 'people')
    ? ['full']
    : entry === 'people'
      ? ['half', 'full']
      : height === 0 || height / 3 >= THIRD_PX
        ? ['third', 'half', 'full']
        : ['half', 'full']
