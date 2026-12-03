import { UMAMI_EVENT } from '@fpp/telemetry/umami'
import { track } from '@fpp/telemetry/browser'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Input } from 'basalt-ui/ui/input'
import { Switch } from 'basalt-ui/ui/switch'
import { useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { Password } from './invitation.tsx'
import { type AccessChange, type LockOutcome, putAccess } from './put-access.ts'

/**
 * Locking in the settings sheet (docs/v9/UX.md, A locked room): a typed or a generated password, whether the people
 * seated stay, and in a locked room its password, a new one or none.
 */
export function LockSection() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { view, slug } = useRoomContext()
  const passwordControl = useLocalControl(() => '')
  const [typed, setTyped] = useControl(passwordControl)
  const signOutControl = useLocalControl(() => false)
  const [signOut, setSignOut] = useControl(signOutControl)
  const [sending, setSending] = useState(false)
  const [outcome, setOutcome] = useState<LockOutcome | null>(null)
  if (view === null) return null
  const { access, code } = view.room
  const locked = access === 'locked'

  const change = async (next: AccessChange) => {
    setSending(true)
    const result = await putAccess(env, { opened: slug, slug: view.room.slug }, next)
    setSending(false)
    setOutcome(result)
    if (result !== 'saved') return
    setTyped('')
    setSignOut(false)
    // The room being locked, not a password changed on a locked one.
    if (next.access === 'locked' && !locked) track(UMAMI_EVENT.roomLocked, { activity: 'poker' })
  }
  const lock = (password?: string) =>
    void change({
      access: 'locked',
      signOut,
      ...(password === undefined ? {} : { code: password }),
    })

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm" data-testid="access-state" data-access={access}>
        {locked ? t`The room is locked.` : t`The room is open to anyone with the link.`}
      </p>
      {code === null ? null : <Password code={code} />}
      <p className="text-sm text-muted-foreground">
        {t`Everyone at the table can see the password, so do not type one you use elsewhere.`}
      </p>
      <form
        className="flex flex-col gap-3"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (typed.trim() !== '') lock(typed.trim())
        }}
      >
        <FormField label={locked ? t`New password` : t`Password`} control={passwordControl}>
          {(bind) => <Input {...bind} data-testid="lock-code" autoComplete="off" />}
        </FormField>
        <FormField
          label={t`Everyone else enters again with the new password`}
          control={signOutControl}
          layout="row"
        >
          {(bind) => <Switch {...bind} data-testid="sign-out" />}
        </FormField>
        <Button type="submit" variant="primary" data-testid="lock-typed" disabled={sending}>
          {locked ? t`Change the password` : t`Lock with this password`}
        </Button>
        <Button
          variant="secondary"
          data-testid="lock-generated"
          disabled={sending}
          onClick={() => lock()}
        >
          {locked ? t`Change to a generated password` : t`Lock with a generated password`}
        </Button>
      </form>
      {locked ? (
        <Button
          variant="ghost"
          data-testid="unlock"
          disabled={sending}
          onClick={() => void change({ access: 'open', signOut: false })}
        >
          {t`Unlock the room`}
        </Button>
      ) : null}
      {outcome === null ? null : (
        <Alert
          tone={outcome === 'saved' ? 'good' : 'warn'}
          data-testid="access-outcome"
          data-outcome={outcome}
        >
          {outcome === 'saved'
            ? t`Saved.`
            : outcome === 'invalid-code'
              ? t`That password is not allowed. Use 2 to 32 characters, no control characters.`
              : outcome === 'refused'
                ? t`Only players seated in this room can change this.`
                : t`The room could not be reached. Try again.`}
        </Alert>
      )}
    </div>
  )
}
