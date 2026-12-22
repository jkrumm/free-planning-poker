import type { RecentRoom } from '@fpp/room-client'
import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { Check, Pin } from 'lucide-react'
import { movesThisPage } from '../../shell/bar.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import type { Live } from './lookup.ts'
import { addressBeside, RoomLine, roomNameOf } from './room-line.tsx'

/**
 * The remembered rooms as the room's name lists them: the name and one line. `current` is the room the person is in.
 * Another room is a deliberate leave of this one, as Home is: the others at the table read "left".
 */
export function RoomList(props: {
  readonly rooms: readonly RecentRoom[]
  readonly live: ReadonlyMap<string, Live>
  readonly current: string
  readonly onOpen: () => void
}) {
  const { t } = useLingui()
  const { leaveFor } = useRoomContext()
  return (
    <ul data-testid="recent" className="flex flex-col gap-0.5">
      {props.rooms.map((room) => {
        const live = props.live.get(room.slug)
        const name = roomNameOf(room, live)
        const address = addressBeside(room, name)
        const current = room.slug === props.current
        return (
          <li
            key={room.slug}
            data-testid="recent-room"
            data-slug={room.slug}
            data-pinned={room.pinned}
          >
            <Link
              to="/room/$slug"
              params={{ slug: room.slug }}
              data-testid="recent-open"
              aria-current={current ? 'page' : undefined}
              onClick={(event) => {
                if (!movesThisPage(event)) return
                props.onOpen()
                if (!current && leaveFor === null) return
                event.preventDefault()
                if (!current) void leaveFor?.(room.slug)
              }}
              className="flex min-w-0 items-center gap-3 rounded-ctrl p-2 focus-ring hover:bg-accent"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium break-words">{name}</span>
                <span className="flex min-h-5 min-w-0 flex-wrap gap-x-2 text-sm text-muted-foreground">
                  {current ? <span>{t`You are here`}</span> : <RoomLine room={room} live={live} />}
                  {address === null ? null : <span className="break-all">{address}</span>}
                </span>
              </span>
              {current ? (
                <Check aria-hidden className="size-icon shrink-0" />
              ) : room.pinned ? (
                <Pin aria-label={t`Pinned`} className="size-icon shrink-0 text-muted-foreground" />
              ) : null}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
