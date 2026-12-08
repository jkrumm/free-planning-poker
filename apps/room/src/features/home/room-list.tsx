import type { RecentRoom } from '@fpp/room-client'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import type { IconComponent } from 'basalt-ui'
import { Check, CircleSlash, Lock, Pin, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Live } from './lookup.ts'

/** A small line under a room's address: an icon and words that wrap, which basalt-ui's Status does not. */
function Line(props: {
  readonly icon: IconComponent
  readonly children: string
  readonly 'data-testid'?: string
  readonly 'data-count'?: number
  readonly 'data-state'?: string
}) {
  const { icon: Icon, children, ...data } = props
  return (
    <span {...data} className="flex min-w-0 items-start gap-1 text-sm text-muted-foreground">
      {/* A box one line high, so the icon sits on the first line of words that wrap. */}
      <span className="flex h-5 shrink-0 items-center">
        <Icon aria-hidden className="size-icon" />
      </span>
      <span className="min-w-0 break-words">{children}</span>
    </span>
  )
}

/** What the address of one remembered room answers now; nothing while there is no answer. */
function RoomState(props: { readonly live: Live | undefined }) {
  const { t } = useLingui()
  const { live } = props
  if (live === undefined) return null
  if (live.kind === 'open') {
    const { people } = live
    if (people === null) return null
    return (
      <Line icon={Users} data-testid="recent-count" data-count={people}>
        {people === 0
          ? t`Nobody here now`
          : plural(people, { one: '# person here now', other: '# people here now' })}
      </Line>
    )
  }
  return (
    <Line
      icon={live.kind === 'locked' ? Lock : CircleSlash}
      data-testid="recent-state"
      data-state={live.kind}
    >
      {live.kind === 'locked'
        ? t`Locked`
        : live.kind === 'free'
          ? t`No room here now`
          : t`A different room now`}
    </Line>
  )
}

/**
 * The remembered rooms, as `/room` and the switcher list them: the display name, the address, and what the address
 * answers now. `current` is the room the person is in. A part of the room's own: basalt-ui's RowList offers a row's
 * actions through its context menu only, and pin and remove must be seen and reached by a finger.
 */
export function RoomList(props: {
  readonly rooms: readonly RecentRoom[]
  readonly live: ReadonlyMap<string, Live>
  readonly current?: string
  readonly onOpen?: () => void
  /** The controls of one row, beside it. */
  readonly renderActions?: (room: RecentRoom, name: string) => ReactNode
}) {
  const { t } = useLingui()
  return (
    <ul data-testid="recent" className="flex flex-col gap-1">
      {props.rooms.map((room) => {
        const live = props.live.get(room.slug)
        const stored = room.name ?? room.slug
        const name = live?.kind === 'open' ? (live.name ?? stored) : stored
        const address = `/room/${room.slug}`
        const current = room.slug === props.current
        return (
          <li
            key={room.slug}
            data-testid="recent-room"
            data-slug={room.slug}
            data-pinned={room.pinned}
            className="flex items-center gap-2 py-1"
          >
            <Link
              to="/room/$slug"
              params={{ slug: room.slug }}
              data-testid="recent-open"
              aria-current={current ? 'page' : undefined}
              onClick={props.onOpen}
              className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-ctrl p-2 hover:bg-accent"
            >
              <span className="font-semibold break-words">{name}</span>
              <span className="text-sm break-all text-muted-foreground">{address}</span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {current ? <Line icon={Check}>{t`This room`}</Line> : null}
                {room.pinned ? <Line icon={Pin}>{t`Pinned`}</Line> : null}
                {/*
                  The state's line is held before its answer is there: the join form stands below this list, and an
                  answer that grew a row would move it out from under a press. A basis of its own, so whether it
                  wraps does not depend on the words.
                */}
                <span className="flex min-h-5 min-w-0 grow basis-40">
                  <RoomState live={live} />
                </span>
              </span>
            </Link>
            {props.renderActions?.(room, name)}
          </li>
        )
      })}
    </ul>
  )
}
