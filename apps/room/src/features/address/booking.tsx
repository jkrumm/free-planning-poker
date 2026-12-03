import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { Status } from 'basalt-ui/ui/status'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { type Availability, type BookingOutcome, isName, lookupName, putName } from './name.ts'
import { useField } from './use-field.ts'

/** How long the field rests before the server is asked about the name in it. */
export const LOOKUP_AFTER_MS = 300

/** What the field says about its value: `current` is the name the room has, `mine` a former one still leading here. */
export type NameCheck = Availability | 'empty' | 'invalid' | 'checking' | 'current'

function useNameCheck(name: string, primary: string): NameCheck {
  const env = useAppEnv()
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
      const availability = await lookupName(env, { name, primary })
      if (!stale) setAnswer({ name, primary, availability })
    }, LOOKUP_AFTER_MS)
    return () => {
      stale = true
      timers.clearTimeout(handle)
    }
  }, [env, ask, name, primary])

  if (name === '') return 'empty'
  if (name === primary) return 'current'
  if (!ask) return 'invalid'
  return answer?.name === name && answer.primary === primary ? answer.availability : 'checking'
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

/** The one field that books a name or changes it, checked as the person types. Players only: the route says the same. */
export function Booking(props: { readonly primary: string }) {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug, self } = useRoomContext()
  const { value: typed, set: setTyped, field } = useField('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<{
    readonly outcome: BookingOutcome
    readonly former: string
  } | null>(null)
  const { primary } = props
  // A phone's keyboard capitalises the first letter; an address has no case.
  const name = typed.trim().toLowerCase()
  const check = useNameCheck(name, primary)
  const spectator = self?.role === 'spectator'
  const blocked =
    check === 'empty' || check === 'invalid' || check === 'current' || check === 'taken'

  const book = async () => {
    if (blocked || sending || spectator) return
    setSending(true)
    const outcome = await putName(env, { opened: slug, slug: primary }, name)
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
        disabled={spectator}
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
        {spectator
          ? t`Only players can book a name.`
          : t`After a change, ${primary} keeps leading here for 30 days.`}
      </p>
      <Button
        type="submit"
        variant="primary"
        data-testid="book-name-submit"
        disabled={blocked || sending || spectator}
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
                : outcome === 'refused'
                  ? t`Only players seated in this room can change this.`
                  : t`The room could not be reached. Try again.`}
        </Alert>
      )}
    </form>
  )
}
