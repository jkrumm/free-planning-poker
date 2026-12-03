import { type Command, type View } from '@fpp/room-core/types'
import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'

/** The plain room's title field, a panel until v9-room-address gives the room's name its place. */
export function PlainTitle() {
  const { view, run } = useRoomContext()
  return view === null ? null : <Title view={view} run={run} />
}

function Title(props: { readonly view: View; readonly run: (command: Command) => Promise<void> }) {
  const { t } = useLingui()
  const [title, setTitle] = useState(props.view.room.name)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (title.trim() !== '')
          void props.run({ type: 'room.setTitle', payload: { name: title.trim() } })
      }}
    >
      <label>
        {t`Room title`}
        {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-address replaces it; the end-to-end suite selects it by test id */}
        <input
          data-testid="room-title"
          value={title}
          maxLength={60}
          onChange={(event) => setTitle(event.currentTarget.value)}
        />
      </label>
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-address replaces it; the end-to-end suite selects it by test id */}
      <button type="submit" data-testid="room-title-save">
        {t`Save title`}
      </button>
    </form>
  )
}
