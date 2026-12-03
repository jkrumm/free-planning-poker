import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { useEffect, useSyncExternalStore } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { StatusCard } from '../../shell/status.tsx'
import { useRoomClock } from '../../shell/use-room-clock.ts'
import { refused, sending } from './attempts.ts'
import { refusalsOf } from './refusals.ts'

/** The whole seconds until `until`, counted down once a second while there are any. */
function useSecondsUntil(until: number): number {
  const { timers } = useAppEnv().ports
  const now = useRoomClock(timers.now() < until ? 1000 : null)
  return Math.max(0, Math.ceil((until - now) / 1000))
}

/**
 * A locked room, to whoever has not entered it (docs/v9/UX.md, A locked room): one field, and nothing of the room. A
 * wrong password says so and nothing else; after too many the screen says when to try again.
 */
export function LockedScreen() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug, state, room } = useRoomContext()
  const passwordControl = useLocalControl(() => '')
  const [password] = useControl(passwordControl)
  const refusals = refusalsOf(env, slug)
  const pausedUntil = useSyncExternalStore(refusals.subscribe, () => refusals.read().pausedUntil)
  const seconds = useSecondsUntil(pausedUntil)

  useEffect(() => {
    if (!state.codeRefused) return
    refusals.write(refused(refusals.read(), env.ports.timers.now()))
  }, [state, env, refusals])

  return (
    <StatusCard title={t`This room is locked`}>
      <p>{t`Type the password, or open the invite link from someone at the table.`}</p>
      <form
        className="flex flex-col gap-3"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (password.trim() === '' || seconds > 0) return
          refusals.write(sending(refusals.read()))
          room.submitCode(password.trim())
        }}
      >
        <FormField label={t`Room password`} control={passwordControl}>
          {(bind) => (
            <Input
              {...bind}
              data-testid="code-input"
              autoComplete="off"
              // 32 characters are at most 64 units; a longer `code` would fail the `hello` frame's schema.
              maxLength={64}
              // oxlint-disable-next-line jsx-a11y/no-autofocus -- the password is the one thing this screen asks for
              autoFocus
            />
          )}
        </FormField>
        {seconds > 0 ? (
          <Alert tone="warn" data-testid="code-paused">
            {t`Too many wrong passwords. Try again in ${plural(seconds, { one: '# second', other: '# seconds' })}.`}
          </Alert>
        ) : state.codeRefused ? (
          <Alert tone="warn" data-testid="code-refused">
            {t`That password is not right.`}
          </Alert>
        ) : null}
        <Button type="submit" variant="primary" data-testid="code-submit" disabled={seconds > 0}>
          {t`Enter room`}
        </Button>
      </form>
    </StatusCard>
  )
}
