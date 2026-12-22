import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { Status } from 'basalt-ui/ui/status'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { type Availability, type BookingOutcome, isName, lookupName, putName } from './name.ts'
import { useField } from './use-field.ts'

/** How long the field rests before the server is asked about the name in it. */
const LOOKUP_AFTER_MS = 300

/** What the field says about its value: `current` is the name the room has, `mine` a former one still leading here. */
export type NameCheck = Availability | 'empty' | 'invalid' | 'checking' | 'current'

/** The check of the typed name, and `refuse` to settle its answer as taken when the route says so (a 409). */
function useNameCheck(
  name: string,
  primary: string,
  locked: boolean,
): { readonly check: NameCheck; readonly refuse: () => void } {
  const env = useAppEnv()
  // Orders the lookups and the refusal: a lookup begun before the refusal of its own name may not overwrite it.
  const clock = useRef(0)
  const refusal = useRef<{
    readonly name: string
    readonly primary: string
    readonly at: number
  } | null>(null)
  const [answer, setAnswer] = useState<{
    readonly name: string
    readonly primary: string
    readonly availability: Availability
  } | null>(null)
  const ask = name !== '' && name !== primary && isName(name)

  useEffect(() => {
    if (!ask) return
    let stale = false
    const { timers } = env.ports
    const handle = timers.setTimeout(async () => {
      clock.current += 1
      const begun = clock.current
      const availability = await lookupName(env, { name, primary, locked })
      const refused = refusal.current
      const overruled = refused?.name === name && refused.primary === primary && begun < refused.at
      if (!stale && !overruled) setAnswer({ name, primary, availability })
    }, LOOKUP_AFTER_MS)
    return () => {
      stale = true
      timers.clearTimeout(handle)
    }
  }, [env, ask, name, primary, locked])

  const refuse = () => {
    clock.current += 1
    refusal.current = { name, primary, at: clock.current }
    setAnswer({ name, primary, availability: 'taken' })
  }
  if (name === '') return { check: 'empty', refuse }
  if (name === primary) return { check: 'current', refuse }
  if (!ask) return { check: 'invalid', refuse }
  const check =
    answer?.name === name && answer.primary === primary ? answer.availability : 'checking'
  return { check, refuse }
}

const TONE = {
  checking: 'neutral',
  free: 'good',
  mine: 'neutral',
  current: 'neutral',
  taken: 'bad',
  invalid: 'warn',
  unknown: 'warn',
} as const

/** The one field that books a name or changes it, checked as the person types. Any seat may book, a spectator's included: the route asks only for a seat in the room. */
export function Booking(props: { readonly primary: string }) {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug, view } = useRoomContext()
  const { value: typed, set: setTyped, field } = useField('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<{
    readonly outcome: BookingOutcome
    readonly former: string
  } | null>(null)
  const { primary } = props
  // A phone's keyboard capitalises the first letter; an address has no case.
  const name = typed.trim().toLowerCase()
  const { check, refuse } = useNameCheck(name, primary, view?.room.access === 'locked')
  const blocked =
    check === 'empty' || check === 'invalid' || check === 'current' || check === 'taken'

  const book = async () => {
    if (blocked || sending) return
    setSending(true)
    const outcome = await putName(env, { opened: slug, slug: primary }, name)
    if (outcome === 'taken') refuse()
    setSending(false)
    setSent({ outcome, former: primary })
    if (outcome === 'saved') setTyped('')
  }

  const word = {
    checking: t`Checking`,
    free: t`Free`,
    mine: t`Yours`,
    current: t`Current`,
    taken: t`Taken`,
    invalid: t`Not allowed`,
    unknown: t`Unknown`,
  }
  const said = {
    checking: null,
    free: t`This name can be booked.`,
    mine: t`This name already leads to this room.`,
    current: t`This is the room's name already.`,
    taken: t`That name is taken. Try another.`,
    invalid: t`Use 3 to 30 characters: a to z, 0 to 9 and hyphens, with at least one letter.`,
    unknown: t`The name could not be checked. You can still try to book it.`,
  }
  const former = sent?.former
  const outcome = sent?.outcome

  return (
    <form
      className="flex flex-col gap-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void book()
      }}
    >
      <FormField
        label={isName(primary) ? t`Change the room's name` : t`Book a name for this room`}
        field={field}
      >
        {(bind) => (
          <Input
            {...bind}
            data-testid="book-name"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={64}
          />
        )}
      </FormField>
      {check === 'empty' ? null : (
        <output data-testid="name-check" data-state={check} className="flex flex-col gap-1 text-sm">
          <Status tone={TONE[check]}>{word[check]}</Status>
          <span className="text-muted-foreground">{said[check]}</span>
        </output>
      )}
      <p className="text-sm text-muted-foreground">
        {t`After a change, ${primary} keeps leading here for 30 days.`}
      </p>
      <Button
        type="submit"
        variant="primary"
        data-testid="book-name-submit"
        disabled={blocked || sending}
      >
        {t`Book name`}
      </Button>
      {outcome === undefined ? null : (
        <Alert
          tone={outcome === 'saved' ? 'good' : 'warn'}
          data-testid="access-outcome"
          data-outcome={outcome}
        >
          {outcome === 'saved'
            ? t`Saved. ${former} keeps leading here for 30 days.`
            : outcome === 'invalid-name'
              ? t`That name is not allowed. Use letters, digits and hyphens.`
              : outcome === 'taken'
                ? t`That name is taken. Try another.`
                : outcome === 'limited'
                  ? t`Too many tries just now, so wait a few minutes and try again.`
                  : outcome === 'refused'
                    ? t`Take a seat in this room to change this.`
                    : t`The room could not be reached. Try again.`}
        </Alert>
      )}
    </form>
  )
}
