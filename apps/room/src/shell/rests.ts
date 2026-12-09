import type { SheetSnap } from 'basalt-ui/ui/sheet'

/**
 * Where the Room sheet rests, by what opened it, held until it closes: the strip's outcome shows the result from a third
 * of the screen, the people from half, a link or a key at full. basalt-ui's Sheet opens at its first point and cannot be
 * told or asked where it rests, and has no point under a third (upstream:6027): once it can, one list does for all.
 * A phone on its side is too low for any rest but the full one.
 */
export const restsOf = (entry: string, side: boolean, _height: number): readonly SheetSnap[] =>
  side || (entry !== 'result' && entry !== 'people')
    ? ['full']
    : entry === 'result'
      ? ['third', 'half', 'full']
      : ['half', 'full']
