import type { Command, View } from '@fpp/room-core/types'
import { ownSeat } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'

/** What a person does with their own seat: rename, become a spectator or a player, leave. */
export function MySeat(props: {
  readonly view: View
  readonly run: (command: Command) => Promise<void>
}) {
  const env = useAppEnv()
  const { t } = useLingui()
  const me = ownSeat(props.view)
  const [name, setName] = useState(me?.name ?? '')
  if (me === undefined) return null
  const next = me.role === 'player' ? 'spectator' : 'player'
  return (
    <section aria-labelledby="my-seat-heading">
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain room until v9-room-shell replaces this screen; no basalt-ui gap */}
      <h2 id="my-seat-heading">{t`Your seat`}</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const trimmed = name.trim()
          if (trimmed === '') return
          const profile = env.store.profile.get()
          if (profile !== null) env.store.profile.set({ ...profile, name: trimmed })
          void props.run({ type: 'seat.rename', payload: { name: trimmed } })
        }}
      >
        <label>
          {t`Your name`}
          {/* oxlint-disable-next-line basalt/primitive-bypass -- plain room until v9-room-shell replaces this screen; no basalt-ui gap */}
          <input
            data-testid="rename-input"
            value={name}
            maxLength={32}
            // oxlint-disable-next-line jsx-a11y/autocomplete-valid -- `nickname` is a WHATWG autofill name the rule's token list lacks
            autoComplete="nickname"
            onChange={(event) => setName(event.currentTarget.value)}
          />
        </label>
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain room until v9-room-shell replaces this screen; no basalt-ui gap */}
        <button type="submit" data-testid="rename">
          {t`Change name`}
        </button>
      </form>
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain room until v9-room-shell replaces this screen; no basalt-ui gap */}
      <button
        type="button"
        data-testid="role-toggle"
        onClick={() =>
          void props.run({ type: 'seat.setRole', payload: { seat: me.index, role: next } })
        }
      >
        {me.role === 'player' ? t`Become a spectator` : t`Become a player`}
      </button>
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain room until v9-room-shell replaces this screen; no basalt-ui gap */}
      <button
        type="button"
        data-testid="leave"
        onClick={() => void props.run({ type: 'seat.leave', payload: {} })}
      >
        {t`Leave the room`}
      </button>
    </section>
  )
}
