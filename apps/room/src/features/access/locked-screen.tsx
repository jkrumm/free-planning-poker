import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { Lock } from 'lucide-react'
import { useEffect } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { StatusCard } from '../../shell/status-screens.tsx'
import { useRoomClock } from '../../shell/use-room-clock.ts'
import { codeOf } from '../../shell/use-room.ts'

/** The whole seconds until `until`, counted down once a second while there are any. */
function useSecondsUntil(until: number): number {
  const { timers } = useAppEnv().ports
  const now = useRoomClock(timers.now() < until ? 1000 : null)
  return Math.max(0, Math.ceil((until - now) / 1000))
}

/**
 * A locked room, to whoever has not entered it (docs/v9/UX.md, A locked room): one field, and nothing of the room. A
 * wrong password says so and nothing else; while the room pauses new passwords the screen says when to try again.
 */
export function LockedScreen() {
  const { t } = useLingui()
  const env = useAppEnv()
  const { state, room } = useRoomContext()
  const passwordControl = useLocalControl(() => '')
  const [password] = useControl(passwordControl)
  const seconds = useSecondsUntil(state.pausedUntil ?? 0)

  // A pasted invite link of this room changes only the fragment, so nothing loads again: it is read here.
  const { submitCode } = room
  const pausedUntil = state.pausedUntil ?? 0
  useEffect(
    () =>
      env.watchHash(() => {
        const code = codeOf(env.hash())
        if (code !== undefined && env.ports.timers.now() >= pausedUntil) submitCode(code)
      }),
    [env, submitCode, pausedUntil],
  )

  return (
    <StatusCard icon={Lock} title={t`This room is locked`}>
      <p>{t`Type the password, or open the invite link from someone at the table.`}</p>
      <form
        className="mx-auto flex w-full max-w-xs flex-col gap-3 pt-2 text-start"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (password.trim() === '' || seconds > 0) return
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
            {t`That password is not right. Check it and try again.`}
          </Alert>
        ) : null}
        <Button type="submit" variant="primary" data-testid="code-submit" disabled={seconds > 0}>
          {t`Enter room`}
        </Button>
      </form>
    </StatusCard>
  )
}
