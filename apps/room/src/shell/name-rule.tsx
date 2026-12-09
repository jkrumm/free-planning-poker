import { useLingui } from '@lingui/react/macro'
import { displayNameProblem, NAME_LIMITS, seatNameProblem } from '@fpp/room-core/types'

/**
 * Holds a typed name against the rule the server applies (room-core's `names.ts`, docs/v9/evidence/room-verdict-2.md,
 * Name rules): `ok` is what lets a form send, `description` is the rule said as the person types, and says nothing
 * while the name is fine or still empty.
 */
export function useNameRule(kind: 'seat' | 'display', typed: string) {
  const { t } = useLingui()
  const problem = kind === 'seat' ? seatNameProblem(typed) : displayNameProblem(typed)
  const max = NAME_LIMITS[kind]
  const said =
    problem === 'characters'
      ? t`Use letters, digits, spaces, apostrophes, hyphens and dots only.`
      : problem === 'long'
        ? t`Use at most ${max} characters.`
        : null
  return {
    ok: problem === undefined,
    /** Whether the field is marked invalid: an empty field is only not ready. */
    invalid: said !== null,
    description:
      said === null ? undefined : (
        <span data-testid="name-rule" data-state={problem}>
          {said}
        </span>
      ),
  }
}
