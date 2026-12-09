/**
 * What a person may be called and what a room may be titled (docs/v9/evidence/room-verdict-2.md, Name rules).
 * Stub: today's behaviour, before the rules of this row exist.
 */
export const NAME_LIMITS = { seat: 32, display: 60 } as const

export type NameProblem = 'empty' | 'characters' | 'long'

const within = (input: string, max: number): string | undefined => {
  const name = input.trim()
  return name.length >= 1 && name.length <= max ? name : undefined
}

export function parseSeatName(input: unknown): string | undefined {
  return typeof input === 'string' ? within(input, NAME_LIMITS.seat) : undefined
}

export function parseDisplayName(input: unknown): string | undefined {
  return typeof input === 'string' ? within(input, NAME_LIMITS.display) : undefined
}

export function seatNameProblem(input: string): NameProblem | undefined {
  return parseSeatName(input) === undefined ? 'empty' : undefined
}

export function displayNameProblem(input: string): NameProblem | undefined {
  return parseDisplayName(input) === undefined ? 'empty' : undefined
}

export const normaliseSeatName = (input: string): string => input.trim()
export const normaliseDisplayName = (input: string): string => input.trim()
export const cleanSeatName = (input: string): string => input.trim()
