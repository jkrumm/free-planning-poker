import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { StatusCard } from '../../shell/status.tsx'

/** The plain room's password field over a locked room, until v9-room-access draws the locked screen. */
export function LockedScreen() {
  const { t } = useLingui()
  const { state, room } = useRoomContext()
  const [code, setCode] = useState('')
  return (
    <StatusCard title={t`This room is locked`}>
      <p>{t`Ask someone at the table for the password, or for the link that carries it.`}</p>
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          room.submitCode(code.trim())
        }}
      >
        <label>
          {t`Room password`}
          {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-access replaces it; the end-to-end suite selects it by test id */}
          <input
            data-testid="code-input"
            value={code}
            autoComplete="off"
            onChange={(event) => setCode(event.currentTarget.value)}
          />
        </label>
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-access replaces it; the end-to-end suite selects it by test id */}
        <button type="submit" data-testid="code-submit">
          {t`Enter room`}
        </button>
        {state.codeRefused ? (
          <p role="alert" data-testid="code-refused">
            {t`That password is not right.`}
          </p>
        ) : null}
      </form>
    </StatusCard>
  )
}

/** The plain room's answer to an address that changed hands, until v9-room-address draws its screen. */
export function ChangedHandsScreen() {
  const { t } = useLingui()
  const { room } = useRoomContext()
  return (
    <StatusCard title={t`This address leads to a different room now`}>
      <p>{t`This address now leads to a different room than the one you remember.`}</p>
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-address replaces it; the end-to-end suite selects it by test id */}
      <button type="button" data-testid="accept-new-room" onClick={room.acceptNewRoom}>
        {t`Join the room at this address`}
      </button>
    </StatusCard>
  )
}
