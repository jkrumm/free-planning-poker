import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { ArrowRight, Tag } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { isName, lookupName } from '../address/name.ts'
import { useCreateRoom } from './use-create-room.ts'

/** How long the name field rests before its name is looked up. */
const NAME_CHECK_MS = 300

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
      const answer = await lookupName(env, { name, primary: '', locked: false })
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

/**
 * The first action: a new room. The name a team may book for it is the rarest need, so its field stands behind "Choose a
 * name". The page places the parts (`children`): on the felt while there is no room yet, beside the rooms' heading after.
 */
export function StartForm(props: {
  readonly className?: string
  readonly children: (parts: {
    readonly start: ReactNode
    readonly choose: ReactNode
    readonly choosing: boolean
    /** The name's field and what the server says; nothing until it is asked for or needed. */
    readonly name: ReactNode
  }) => ReactNode
}) {
  const { t } = useLingui()
  const nameControl = useLocalControl(() => '')
  const [typed] = useControl(nameControl)
  const [choosing, setChoosing] = useState(false)
  const name = choosing ? typed.trim().toLowerCase() : ''
  const state = useNameState(name)
  const { create, creating, failure } = useCreateRoom()
  // Typing over a name that was refused takes the refusal back.
  const refused = failure !== null && (failure.name ?? '') === name ? failure.reason : null
  // A name refused as taken shows no answer, but the line stays: nothing moves from the first letter on.
  const answer = refused === 'taken' ? null : state
  const rule = t`Use 3 to 30 letters, digits or hyphens, with at least one letter.`
  const taken = t`That name is taken. Try another.`

  return (
    <form
      className={props.className}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (name !== '' && !isName(name)) return
        void create(name === '' ? undefined : name)
      }}
    >
      {props.children({
        start: (
          <Button
            type="submit"
            variant="primary"
            data-testid="start"
            loading={creating}
            focusableWhenDisabled
          >
            {t`Start planning`}
            <ArrowRight aria-hidden className="size-icon" />
          </Button>
        ),
        choose: (
          <Button
            variant="ghost"
            data-testid="create-name-open"
            aria-expanded={choosing}
            onClick={() => setChoosing((now) => !now)}
          >
            <Tag aria-hidden className="size-icon" />
            {t`Choose a name`}
          </Button>
        ),
        choosing,
        name: (
          <>
            {choosing ? (
              <div className="flex w-full max-w-sm animate-enter-item flex-col gap-2 text-start">
                <FormField label={t`Room name`} control={nameControl}>
                  {(bind) => (
                    <Input
                      {...bind}
                      data-testid="create-name"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={30}
                      // oxlint-disable-next-line jsx-a11y/no-autofocus -- the person has just asked for this field
                      autoFocus
                    />
                  )}
                </FormField>
                <output
                  data-testid="create-name-state"
                  data-state={name === '' ? undefined : answer}
                  className="min-h-5 text-sm text-muted-foreground"
                >
                  {name === ''
                    ? t`Start planning opens the room under this name.`
                    : answer === null
                      ? null
                      : answer === 'free'
                        ? t`That name is free.`
                        : answer === 'taken'
                          ? taken
                          : rule}
                </output>
              </div>
            ) : null}
            {refused === null ? null : (
              <Alert tone="warn" data-testid="create-failed" data-reason={refused}>
                {refused === 'taken'
                  ? taken
                  : refused === 'invalid'
                    ? rule
                    : refused === 'limited'
                      ? t`Too many tries just now, so wait a few minutes and try again.`
                      : t`The room could not be created. Check your connection and try again.`}
              </Alert>
            )}
          </>
        ),
      })}
    </form>
  )
}
