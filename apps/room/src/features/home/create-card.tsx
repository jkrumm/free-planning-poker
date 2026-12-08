import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Input } from 'basalt-ui/ui/input'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { isName, lookupName } from '../address/name.ts'
import { useCreateRoom } from './use-create-room.ts'

/** How long the name field rests before its name is looked up. */
export const NAME_CHECK_MS = 300

/** What the name beside "Start planning" is, as it is typed; nothing for an empty field. */
function useNameState(typed: string): 'invalid' | 'free' | 'taken' | null {
  const env = useAppEnv()
  const [checked, setChecked] = useState<{ name: string; state: 'free' | 'taken' } | null>(null)
  const name = isName(typed) ? typed : undefined
  useEffect(() => {
    if (name === undefined) return
    const { timers } = env.ports
    let current = true
    const check = async () => {
      // A room that does not exist yet has no primary address, so a held name is another room's.
      const answer = await lookupName(env, { name, primary: '' })
      if (!current || (answer !== 'free' && answer !== 'taken')) return
      setChecked({ name, state: answer })
    }
    const handle = timers.setTimeout(() => void check(), NAME_CHECK_MS)
    return () => {
      current = false
      timers.clearTimeout(handle)
    }
  }, [env, name])
  if (typed === '') return null
  if (name === undefined) return 'invalid'
  return checked?.name === name ? checked.state : null
}

/** The first action: a new room, with a name booked for it if the person gives one. */
export function CreateCard() {
  const { t } = useLingui()
  const nameControl = useLocalControl(() => '')
  const [typed] = useControl(nameControl)
  const name = typed.trim().toLowerCase()
  const state = useNameState(name)
  const { create, creating, failure } = useCreateRoom()
  // Typing over a name that was refused takes the refusal back.
  const refused = failure !== null && (failure.name ?? '') === name ? failure.reason : null
  // A name refused as taken shows no answer, but the line stays: Start planning keeps its place from the first letter on.
  const answer = refused === 'taken' ? null : state
  const rule = t`Use 3 to 30 letters, digits or hyphens, with at least one letter.`
  const taken = t`That name is taken. Try another.`

  return (
    <Card>
      <CardBand title={t`New room`} />
      <form
        className="flex flex-col gap-3 px-4 pb-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (name !== '' && !isName(name)) return
          void create(name === '' ? undefined : name)
        }}
      >
        <FormField label={t`Name for the room (optional)`} control={nameControl}>
          {(bind) => (
            <Input
              {...bind}
              data-testid="create-name"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={30}
            />
          )}
        </FormField>
        {name === '' ? null : (
          <output
            data-testid="create-name-state"
            data-state={answer}
            className="min-h-10 text-sm text-muted-foreground"
          >
            {answer === null
              ? null
              : answer === 'free'
                ? t`That name is free.`
                : answer === 'taken'
                  ? taken
                  : rule}
          </output>
        )}
        <Button
          type="submit"
          variant="primary"
          data-testid="start"
          disabled={creating}
          focusableWhenDisabled
        >
          {t`Start planning`}
        </Button>
        {refused === null ? null : (
          <Alert tone="warn" data-testid="create-failed" data-reason={refused}>
            {refused === 'taken'
              ? taken
              : refused === 'invalid'
                ? rule
                : t`The room could not be created. Check your connection and try again.`}
          </Alert>
        )}
      </form>
    </Card>
  )
}
