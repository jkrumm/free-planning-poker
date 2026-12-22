// The series group `counts` (DESIGN.md, Series): one hue per counted thing, authored in the room's token file.
import { BASALT, groupTokens } from 'basalt-ui/tokens'
import '../../basalt.tokens.css'

const hue = (thing: 'users' | 'estimates' | 'rooms') => ({
  light: `var(--basalt-counts-${thing})`,
  dark: `var(--basalt-counts-${thing})`,
})

export const usersColor = hue('users')
export const estimatesColor = hue('estimates')
export const roomsColor = hue('rooms')

/** The same hues for a figure, which reads each one's ink. */
export const figureSeries = groupTokens('counts', {
  users: usersColor,
  estimates: estimatesColor,
  rooms: roomsColor,
})

const ink = (token: string) => ({ light: token, dark: token })

/** What is no counted thing (page views, visits, an earlier year) stays in ink. */
export const strongInk = ink(BASALT.ink)
export const mutedInk = ink(BASALT.inkMuted)
export const faintInk = ink(BASALT.inkFaint)

/** Px beside a line chart for its y ticks: on a phone the kit writes them into the plot, where the lines cross them. */
export const LINE_GUTTER = 40
