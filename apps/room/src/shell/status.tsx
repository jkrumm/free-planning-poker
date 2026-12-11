import type { ClientStatus } from '@fpp/room-client'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { cn } from 'basalt-ui/core/cn'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Status } from 'basalt-ui/ui/status'
import type { ComponentType, ReactNode } from 'react'
import { useAppEnv } from '../app-env.tsx'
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

/** The frame of a screen that covers the table: a card with a title, a line and the one thing to do. */
export function StatusCard(props: {
  readonly title: string
  readonly children: ReactNode
  readonly action?: ReactNode
}) {
  return (
    <Card className="w-full max-w-md" data-testid="status-screen">
      <CardBand title={props.title} headingLevel={2} wrap />
      <div className="flex flex-col gap-4 px-(--basalt-card-edge) pt-2 pb-4">
        <div className="flex flex-col gap-3 text-muted-foreground">{props.children}</div>
        {props.action === undefined ? null : (
          <div className="flex flex-wrap gap-2">{props.action}</div>
        )}
      </div>
    </Card>
  )
}

function Connecting() {
  const { t } = useLingui()
  return (
    <StatusCard title={t`Connecting to the room…`}>{t`The table appears in a moment.`}</StatusCard>
  )
}

function Reconnecting() {
  const { t } = useLingui()
  return (
    <Alert tone="warn" title={t`Connection lost`}>
      {t`Your seat and your vote are kept.`}
    </Alert>
  )
}

function Draining() {
  const { t } = useLingui()
  return (
    <Alert tone="info" title={t`The server is restarting`}>
      {t`You are back at the table in a moment. Your seat and your vote are kept.`}
    </Alert>
  )
}

function ReloadRequired() {
  const { t } = useLingui()
  const env = useAppEnv()
  return (
    <StatusCard
      title={t`This page is out of date`}
      action={
        <Button variant="primary" data-testid="reload" onClick={env.reload}>
          {t`Reload page`}
        </Button>
      }
    >
      {t`A newer version of the room is running. Reload the page to continue.`}
    </StatusCard>
  )
}

function Rejoin() {
  const { t } = useLingui()
  const { room } = useRoomContext()
  return (
    <Button variant="primary" data-testid="rejoin" onClick={room.rejoin}>
      {t`Take a seat again`}
    </Button>
  )
}

function Kicked() {
  const { t } = useLingui()
  return (
    <StatusCard title={t`You were removed from the room`} action={<Rejoin />}>
      {t`Someone at the table removed your seat.`}
    </StatusCard>
  )
}

function Gone() {
  const { t } = useLingui()
  return (
    <StatusCard title={t`You have no seat in this room`} action={<Rejoin />}>
      {t`Your seat was given up while you were away. Take a seat again to join the table.`}
    </StatusCard>
  )
}

function NoRoom() {
  const { t } = useLingui()
  return <StatusCard title={t`No room here`}>{t`There is no room at this address.`}</StatusCard>
}

function Locked() {
  const { t } = useLingui()
  return (
    <StatusCard
      title={t`This room is locked`}
    >{t`Ask someone at the table for the link.`}</StatusCard>
  )
}

function ChangedHands() {
  const { t } = useLingui()
  return (
    <StatusCard title={t`This address leads to a different room now`}>
      {t`The room you remember is no longer at this address.`}
    </StatusCard>
  )
}

/** The shell's own screen of each status; a feature's screen for a status replaces it. `live` has none. */
export const SHELL_SCREENS: Readonly<Partial<Record<ClientStatus, ComponentType>>> = {
  connecting: Connecting,
  locked: Locked,
  'changed-hands': ChangedHands,
  reconnecting: Reconnecting,
  draining: Draining,
  'reload-required': ReloadRequired,
  kicked: Kicked,
  gone: Gone,
  'no-room': NoRoom,
}
