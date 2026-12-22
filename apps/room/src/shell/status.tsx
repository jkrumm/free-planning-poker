import type { ClientStatus } from '@fpp/room-client'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { cn } from 'basalt-ui/core/cn'
import { Status } from 'basalt-ui/ui/status'
import type { ComponentType } from 'react'
import { deferred } from './deferred.tsx'
import { useRoomContext } from './room-context.tsx'

/** The status in one word or two, for the chip in the bar. */
export const WORD = {
  connecting: msg`Connecting`,
  locked: msg`Locked`,
  'changed-hands': msg`New room here`,
  live: msg`Live`,
  reconnecting: msg`Reconnecting`,
  draining: msg`Restarting`,
  'reload-required': msg`Out of date`,
  kicked: msg`Removed`,
  gone: msg`No seat`,
  'no-room': msg`No room`,
} as const

export const TONE = {
  connecting: 'neutral',
  locked: 'neutral',
  'changed-hands': 'neutral',
  live: 'good',
  reconnecting: 'warn',
  draining: 'warn',
  'reload-required': 'bad',
  kicked: 'bad',
  gone: 'neutral',
  'no-room': 'neutral',
} as const

/** The statuses in which the room keeps its table usable; every other one covers it. */
export const OPEN_STATUSES: ReadonlySet<ClientStatus> = new Set([
  'live',
  'reconnecting',
  'draining',
])

/** The statuses a seat passes through while it keeps its table: a steady chip is as wide as the longest of their words. */
const IN_PLACE: readonly ClientStatus[] = ['connecting', ...OPEN_STATUSES]

/**
 * The connection in the bar: `data-status` is the client's status, whatever the words say. With `steady` the words lie in
 * one cell, one shown and the others hidden from eyes and screen readers, so a change moves nothing beside the chip in any
 * language. Without it the chip is its word alone: a narrow bar has no room to spare and no table under it.
 */
export function StatusChip({ steady }: { readonly steady: boolean }) {
  const { i18n } = useLingui()
  const { state } = useRoomContext()
  const { status } = state
  const held = steady ? IN_PLACE : []
  const stacked = held.includes(status) ? held : [...held, status]
  return (
    <output data-testid="status" data-status={status} className="grid shrink-0">
      {stacked.map((one) => (
        <span key={one} className={cn('col-start-1 row-start-1', one !== status && 'invisible')}>
          <Status tone={TONE[one]}>{i18n._(WORD[one])}</Status>
        </span>
      ))}
    </output>
  )
}

const screens = () => import('./status-screens.tsx')

/** The banner of a vote that waits before the status says that the line is lost. */
export const UnsentBanner = deferred(screens, 'Unsent')

/**
 * The shell's own screen of each status, a chunk of its own as the first seat draws none; a feature's screen for a status
 * replaces it. `live` has none.
 */
export const SHELL_SCREENS: Readonly<Partial<Record<ClientStatus, ComponentType>>> = {
  connecting: deferred(screens, 'Connecting'),
  locked: deferred(screens, 'Locked'),
  'changed-hands': deferred(screens, 'ChangedHands'),
  reconnecting: deferred(screens, 'Reconnecting'),
  draining: deferred(screens, 'Draining'),
  'reload-required': deferred(screens, 'ReloadRequired'),
  kicked: deferred(screens, 'Kicked'),
  gone: deferred(screens, 'Gone'),
  'no-room': deferred(screens, 'NoRoom'),
}
