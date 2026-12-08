import type { View } from '@fpp/room-core/types'
import { mergeNotice, NOTICE_QUIET_MS, noticesBetween, type Notice } from '@fpp/room-core/view'
import { plural } from '@lingui/core/macro'
import { notify } from 'basalt-ui'
import { useEffect, useRef } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

type SeatNotice = Exclude<Notice, { readonly kind: 'poked' }>

/** Draws nothing: compares each view with the one before it and hands what is news to the toast host. */
export function PresenceNotices() {
  const { state, view, prefs, room } = useRoomContext()
  const { timers } = useAppEnv().ports
  const previous = useRef<View | null>(null)
  /** The last notice of each kind, which one arriving within the burst grows. */
  const open = useRef(new Map<SeatNotice['kind'], SeatNotice>())
  const { welcomedAt, kickedSeats } = state
  const { session } = room

  useEffect(() => {
    const before = previous.current
    previous.current = view
    if (view === null || welcomedAt === null || !prefs.notices) return
    const now = timers.now()
    const notices = noticesBetween(before, view, [], {
      now,
      quietUntil: welcomedAt + NOTICE_QUIET_MS,
      seen: new Set(),
      kicked: new Set(kickedSeats),
    })
    for (const incoming of notices) {
      if (incoming.kind === 'poked') continue
      const notice = mergeNotice(
        open.current.get(incoming.kind) ?? null,
        incoming,
        now,
      ) as SeatNotice
      open.current.set(notice.kind, notice)
      const name = notice.first
      const others = notice.others
      const message = {
        joined: plural(others, {
          0: `${name} joined`,
          one: `${name} and # other joined`,
          other: `${name} and # others joined`,
        }),
        left: plural(others, {
          0: `${name} left`,
          one: `${name} and # other left`,
          other: `${name} and # others left`,
        }),
        removed: plural(others, {
          0: `${name} was removed`,
          one: `${name} and # other were removed`,
          other: `${name} and # others were removed`,
        }),
      }[notice.kind]
      // An error is the one kind that stays until it is dismissed; the key lets a grown notice replace its toast.
      notify(notice.kind === 'removed' ? 'error' : 'info', {
        message,
        key: `presence-${session}-${notice.kind}-${notice.at}`,
      })
    }
  }, [view, welcomedAt, kickedSeats, prefs.notices, session, timers])

  return null
}
