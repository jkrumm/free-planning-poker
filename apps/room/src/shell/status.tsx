import type { ClientStatus } from '@fpp/room-client'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Card } from 'basalt-ui/ui/card'
import { Status } from 'basalt-ui/ui/status'
import type { ComponentType, ReactNode } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { useRoomContext } from './room-context.tsx'

/** The status in one word or two, for the chip in the bar. */
const WORD = {
  connecting: msg`Connecting`,
  locked: msg`Locked`,
  'changed-hands': msg`New room here`,
  live: msg`Live`,
  reconnecting: msg`Reconnecting`,
  draining: msg`Restarting`,
  'reload-required': msg`Out of date`,
  kicked: msg`Removed`,
  gone: msg`No seat`,
} as const

const TONE = {
  connecting: 'neutral',
  locked: 'neutral',
  'changed-hands': 'neutral',
  live: 'good',
  reconnecting: 'warn',
  draining: 'warn',
  'reload-required': 'bad',
  kicked: 'bad',
  gone: 'neutral',
} as const

/** The statuses in which the room keeps its table usable; every other one covers it. */
export const OPEN_STATUSES: ReadonlySet<ClientStatus> = new Set([
  'live',
  'reconnecting',
  'draining',
])

/** The connection in the bar: `data-status` is the client's status, whatever the words say. */
export function StatusChip() {
  const { i18n } = useLingui()
  const { state } = useRoomContext()
  const { status } = state
  return (
    <output data-testid="status" data-status={status} className="shrink-0">
      <Status tone={TONE[status]}>{i18n._(WORD[status])}</Status>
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
      <div className="flex flex-col gap-4 p-4">
        {/* oxlint-disable-next-line basalt/primitive-bypass -- CardBand truncates its title, and a screen's title must wrap in every language (the harness's overflow check); filed upstream */}
        <h2 className="text-lg font-semibold text-foreground">{props.title}</h2>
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
          {t`Reload`}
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
}
