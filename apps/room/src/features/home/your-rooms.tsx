import type { RecentRoom } from '@fpp/room-client'
import { useLingui } from '@lingui/react/macro'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { useEffect, useRef, useState } from 'react'
import type { Live } from './lookup.ts'
import { RoomTile } from './room-tile.tsx'

/** How many rooms stand on the page before "Show all": two rows on a laptop. */
const FIRST = 6

/** The tiles on `/room`, and the way back from a removal. */
export function YourRooms(props: {
  readonly rooms: readonly RecentRoom[]
  readonly live: ReadonlyMap<string, Live>
  readonly removed: RecentRoom | null
  readonly onPin: (room: RecentRoom) => void
  readonly onRemove: (room: RecentRoom) => void
  readonly onRestore: () => void
}) {
  const { t } = useLingui()
  const { rooms, live, removed } = props
  const [all, setAll] = useState(false)
  const undo = useRef<HTMLButtonElement>(null)
  // The button that was pressed is gone with its tile: the focus moves to the way back.
  useEffect(() => {
    if (removed !== null) undo.current?.focus()
  }, [removed])
  const removedName = removed === null ? '' : (removed.name ?? removed.slug)
  const count = rooms.length

  return (
    <div className="@container flex flex-col gap-8">
      {removed === null ? null : (
        <Alert tone="info" data-testid="recent-removed">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span className="min-w-0 break-words">{t`Removed ${removedName} from your rooms.`}</span>
            <Button ref={undo} size="sm" data-testid="recent-undo" onClick={props.onRestore}>
              {t`Undo`}
            </Button>
          </span>
        </Alert>
      )}
      <ul
        data-testid="recent"
        className="grid gap-x-6 gap-y-4 @regular:grid-cols-2 @regular:gap-y-8 @wide:grid-cols-3"
      >
        {(all ? rooms : rooms.slice(0, FIRST)).map((room) => (
          <RoomTile
            key={room.slug}
            room={room}
            live={live.get(room.slug)}
            onPin={() => props.onPin(room)}
            onRemove={() => props.onRemove(room)}
          />
        ))}
      </ul>
      {all || count <= FIRST ? null : (
        <div className="flex justify-center">
          <Button data-testid="recent-all" onClick={() => setAll(true)}>
            {t`Show all ${count} rooms`}
          </Button>
        </div>
      )}
    </div>
  )
}
