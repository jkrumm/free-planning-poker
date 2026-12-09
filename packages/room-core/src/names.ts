/**
 * What a person may be called and what a room may be titled (docs/v9/evidence/room-verdict-2.md, Name rules). One parser
 * per name, the only way a name enters the room: the protocol's schemas wrap them, and the forms hold what is typed
 * against the same `...Problem` function, so the rule a person reads while typing is the rule the server applies.
 *
 * The allowed set is the letters of any script, digits, spaces, apostrophes, hyphens and dots, which the six languages
 * of the room need; control, zero-width and bidirectional-override characters, which break rendering, are in no name.
 * Names stored before these rules are read with the `normalise...` functions and never refused.
 */

/** The longest a seat's name and a room's display name may be, in characters as people count them. */
export const NAME_LIMITS = { seat: 24, display: 60 } as const

/** Why a typed name is no name: nothing but space, a character outside the set, or too long. */
export type NameProblem = 'empty' | 'characters' | 'long'

/** A letter or digit first, then any of the set; a combining mark belongs to its letter. */
const NAME = /^[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd} '’.-]*$/u
const OUTSIDE = /[^\p{L}\p{M}\p{Nd} '’.-]/gu
const UNSEEN = /[\p{Cc}\p{Cf}]/gu

const count = (text: string): number => Array.from(text).length

/** The first letter in capitals, unless its capital is more than one character (`ß`). */
function capital(text: string): string {
  const first = text.codePointAt(0)
  if (first === undefined) return text
  const letter = String.fromCodePoint(first)
  const upper = letter.toUpperCase()
  return upper.length === letter.length ? upper + text.slice(letter.length) : text
}

const tidy = (text: string): string => text.replace(/\p{Zs}+/gu, ' ').trim()

function problemOf(input: string, max: number): NameProblem | undefined {
  const name = tidy(input)
  if (name === '') return 'empty'
  if (!NAME.test(name)) return 'characters'
  return count(name) > max ? 'long' : undefined
}

/** Why a typed seat name cannot be taken; `undefined` when `parseSeatName` takes it. */
export const seatNameProblem = (input: string): NameProblem | undefined =>
  problemOf(input, NAME_LIMITS.seat)

/** Why a typed display name cannot be taken; `undefined` when `parseDisplayName` takes it. */
export const displayNameProblem = (input: string): NameProblem | undefined =>
  problemOf(input, NAME_LIMITS.display)

/** A seat's name as the room keeps it: trimmed, inner space collapsed, the first letter capital. Refused otherwise. */
export function parseSeatName(input: unknown): string | undefined {
  if (typeof input !== 'string' || seatNameProblem(input) !== undefined) return undefined
  return capital(tidy(input))
}

/** A room's display name as the room keeps it: trimmed, inner space collapsed, case as typed. Refused otherwise. */
export function parseDisplayName(input: unknown): string | undefined {
  if (typeof input !== 'string' || displayNameProblem(input) !== undefined) return undefined
  return tidy(input)
}

/** Whitespace of any kind one space, what breaks rendering gone, the ends trimmed. */
const tidied = (input: string): string =>
  input.replace(/\s+/gu, ' ').replace(UNSEEN, '').replace(/ {2,}/gu, ' ').trim()

/** A seat name stored before the rules, as it is shown: tidied and capitalised, never refused for what else it holds. */
export const normaliseSeatName = (input: string): string => capital(tidied(input))

/** A display name stored before the rules, as it is shown: tidied, its case kept. */
export const normaliseDisplayName = (input: string): string => tidied(input)

/**
 * A name a device kept from before the rules, made one the server takes: what is outside the set is dropped, the name
 * starts at its first letter or digit and ends at the cap. `''` where nothing is left.
 */
export function cleanSeatName(input: string): string {
  const kept = tidied(input.replace(OUTSIDE, (char) => (/\s/u.test(char) ? ' ' : ''))).replace(
    /^[^\p{L}\p{Nd}]+/u,
    '',
  )
  return capital(Array.from(kept).slice(0, NAME_LIMITS.seat).join('').trim())
}
