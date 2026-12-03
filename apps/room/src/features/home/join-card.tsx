import { useLingui } from '@lingui/react/macro'
import { useNavigate } from '@tanstack/react-router'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Input } from 'basalt-ui/ui/input'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { isName } from '../address/name.ts'
import { parseJoin } from './address.ts'
import { lookUp } from './lookup.ts'
import { useCreateRoom } from './use-create-room.ts'

/** Why a text opened nothing, with the text it answers: typing another takes the answer back. */
type Refusal = { readonly typed: string } & (
  | { readonly kind: 'invalid' }
  | { readonly kind: 'free'; readonly slug: string }
)

/** One field that takes a link, a number or a name, and says so where the address leads nowhere. */
export function JoinCard() {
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
    <Card>
      <CardBand title={t`Join a room`} />
      <div className="flex flex-col gap-3 px-4 pb-4">
        <form
          className="flex flex-col gap-3"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            if (typed.trim() !== '') void join()
          }}
        >
          <FormField label={t`Link, number or name`} control={addressControl}>
            {(bind) => (
              <Input
                {...bind}
                data-testid="join-address"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            )}
          </FormField>
          <Button type="submit" data-testid="join">
            {t`Join room`}
          </Button>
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
              : t`The room could not be created. Check your connection and try again.`}
          </Alert>
        )}
      </div>
    </Card>
  )
}
