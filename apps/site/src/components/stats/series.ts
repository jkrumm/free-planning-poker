// The series group `counts` (DESIGN.md, Series): one hue per counted thing, authored in the room's token file.
import '../../basalt.tokens.css'

const hue = (thing: 'users' | 'estimates' | 'rooms') => ({
  light: `var(--basalt-counts-${thing})`,
  dark: `var(--basalt-counts-${thing})`,
})

export const usersColor = hue('users')
export const estimatesColor = hue('estimates')
export const roomsColor = hue('rooms')
