import type { RecentRoom } from '@fpp/room-client'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { type IconComponent, useFormat } from 'basalt-ui'
import { CircleSlash, Lock } from 'lucide-react'
import { useAppEnv } from '../../app-env.tsx'
import type { Live } from './lookup.ts'

/** The name a remembered room goes by: the one it answers with now, else the stored one, else its address. */
export const roomNameOf = (room: RecentRoom, live: Live | undefined): string => {
  const stored = room.name ?? room.slug
  return live?.kind === 'open' ? (live.name ?? stored) : stored
}

const bare = (text: string) => text.toLowerCase().replaceAll(/[^\p{L}\p{N}]+/gu, '')

/** The address, where it says something the name does not: "Team Alpha" stands at 482913. */
export const addressBeside = (room: RecentRoom, name: string): string | null =>
  bare(name) === bare(room.slug) ? null : room.slug

/**
 * The one line under a remembered room's name: who is there now, what else its address answers, or when this device was
 * last there. An answer replaces the words and never adds a line.
 */
export function RoomLine(props: {
  readonly room: RecentRoom
  readonly live: Live | undefined
  /** The table beside the line draws the lock already. */
  readonly drawn?: boolean
}) {
  const env = useAppEnv()
  const { t } = useLingui()
  const format = useFormat()
  const { room, live } = props
  if (live !== undefined && live.kind !== 'open') {
    const Icon: IconComponent = live.kind === 'locked' ? Lock : CircleSlash
    return (
      <span
        data-testid="recent-state"
        data-state={live.kind}
        className="flex min-w-0 items-center gap-1"
      >
        {props.drawn === true && live.kind === 'locked' ? null : (
          <Icon aria-hidden className="size-icon shrink-0" />
        )}
        <span className="min-w-0 break-words">
          {live.kind === 'locked'
            ? t`Locked`
            : live.kind === 'free'
              ? t`No room here now`
              : t`A different room now`}
        </span>
      </span>
    )
  }
  const people = live?.people ?? 0
  if (people > 0)
    return (
      <span data-testid="recent-count" data-count={people} className="font-medium text-foreground">
        {plural(people, { one: '# here now', other: '# here now' })}
      </span>
    )
  const visited = format.relative(room.visitedAt, env.ports.timers.now())
  return <span data-testid="recent-visit">{t`Visited ${visited}`}</span>
}
