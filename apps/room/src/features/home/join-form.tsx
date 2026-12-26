import { parseJoin } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { useNavigate } from '@tanstack/react-router'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { isName } from '../address/name.ts'
import { lookUp } from './lookup.ts'
import { useCreateRoom } from './use-create-room.ts'

/** Why a text opened nothing, with the text it answers: typing another takes the answer back. */
type Refusal = { readonly typed: string } & (
  | { readonly kind: 'invalid' }
  | { readonly kind: 'free'; readonly slug: string }
)

/** One field that takes a link, a number or a name, and says so where the address leads nowhere. */
export function JoinForm() {
  const env = useAppEnv()
  const { t } = useLingui()
  const navigate = useNavigate()
  const addressControl = useLocalControl(() => '')
  const [typed] = useControl(addressControl)
  const [answered, setAnswered] = useState<Refusal | null>(null)
  const refusal = answered?.typed === typed ? answered : null
  const { create, creating, failure } = useCreateRoom()
  /** What the field holds now: an answer for an earlier text is dropped. */
  const latest = useRef(typed)
  useEffect(() => {
    latest.current = typed
    return () => {
      latest.current = ''
    }
  }, [typed])

  const join = async () => {
    const target = parseJoin(typed)
    if (target === undefined) {
      setAnswered({ typed, kind: 'invalid' })
      return
    }
    const answer = await lookUp(env, target.slug)
    if (latest.current !== typed) return
    if (answer?.kind === 'free') {
      setAnswered({ typed, kind: 'free', slug: target.slug })
      return
    }
    // With no answer the room's own screen says what is wrong.
    await navigate({
      to: '/room/$slug',
      params: { slug: target.slug },
      ...(target.fragment === '' ? {} : { hash: target.fragment }),
    })
  }

  const free = refusal?.kind === 'free' ? refusal.slug : null
  const bookable = free !== null && isName(free) ? free : undefined

  return (
    <div className="flex w-full flex-col gap-3">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (typed.trim() !== '') void join()
        }}
      >
        <FormField
          label={t`Join an existing room`}
          description={t`Paste its link, or type its number or name.`}
          control={addressControl}
        >
          {(bind) => (
            <span className="flex gap-2">
              <Input
                {...bind}
                className="min-w-0 flex-1"
                data-testid="join-address"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
              <Button type="submit" data-testid="join">
                {t`Join room`}
              </Button>
            </span>
          )}
        </FormField>
      </form>
      {refusal?.kind === 'invalid' ? (
        <Alert tone="warn" data-testid="join-invalid">
          {t`That is not a room link, number or name. Check it and try again.`}
        </Alert>
      ) : null}
      {free === null ? null : (
        <Alert tone="info" data-testid="join-free">
          {t`There is no room at /room/${free}.`}
        </Alert>
      )}
      {free === null ? null : (
        <Button
          data-testid="join-create"
          disabled={creating}
          focusableWhenDisabled
          onClick={() => void create(bookable)}
        >
          {bookable === undefined ? t`Start a new room` : t`Create the room ${free}`}
        </Button>
      )}
      {free === null || failure === null || failure.name !== bookable ? null : (
        <Alert tone="warn" data-testid="create-failed" data-reason={failure.reason}>
          {failure.reason === 'taken'
            ? t`That name is taken. Try another.`
            : failure.reason === 'limited'
              ? t`Too many tries just now, so wait a few minutes and try again.`
              : t`The room could not be created. Check your connection and try again.`}
        </Alert>
      )}
    </div>
  )
}
