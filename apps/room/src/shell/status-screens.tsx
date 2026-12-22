import { SmallTable } from '@fpp/table/small'
import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import type { IconComponent } from 'basalt-ui'
import { cn } from 'basalt-ui/core/cn'
import { Heading } from 'basalt-ui/page'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { DoorOpen, Hourglass, Lock, MapPinned, RefreshCw, Shuffle, UserMinus } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { unsentCard } from '../own-view.ts'
import { useRoomContext } from './room-context.tsx'
import styles from './place.module.css'

/**
 * A screen that stands where the table would (docs/v9/UX.md, Before the seat): the empty felt with the state's sign on
 * it, what happened, and the one thing to do. No card and no box: the felt is the picture, the words stand under it.
 */
export function StatusCard(props: {
  readonly icon: IconComponent
  readonly title: string
  readonly children: ReactNode
  readonly action?: ReactNode
  /** The page's own heading, where no bar over it holds one. */
  readonly level?: 1 | 2
  /** Shown only when it lasts: a quick connection passes without it. */
  readonly late?: boolean
}) {
  const { icon: Icon } = props
  return (
    <div
      className={cn(
        'flex w-full max-w-xl flex-col items-center gap-6 text-center',
        props.late && styles.late,
      )}
      data-testid="status-screen"
      data-density="comfortable"
    >
      <SmallTable people={0}>
        <Icon aria-hidden className="size-10" />
      </SmallTable>
      <div className="flex w-full max-w-md flex-col items-center gap-4">
        <div className="flex w-full flex-col items-center gap-2">
          <Heading level={props.level ?? 2} size="headline">
            {props.title}
          </Heading>
          <div className="flex w-full flex-col gap-3 text-balance text-muted-foreground">
            {props.children}
          </div>
        </div>
        {props.action === undefined ? null : (
          <div className="flex flex-wrap justify-center gap-2 pointer-coarse:gap-5">
            {props.action}
          </div>
        )}
      </div>
    </div>
  )
}

/** A room that has not answered for a while (`slow`): a network may block it for good, so the screen offers a way on. */
export function Connecting() {
  const { t } = useLingui()
  const env = useAppEnv()
  const { slow } = useRoomContext().state
  return (
    <StatusCard
      icon={Hourglass}
      title={t`Connecting to the room…`}
      late
      action={
        slow ? (
          <>
            <Button variant="primary" data-testid="reload" onClick={env.reload}>
              {t`Reload page`}
            </Button>
            <Button nativeButton={false} render={<Link to="/room" data-testid="to-rooms" />}>
              {t`Go to your rooms`}
            </Button>
          </>
        ) : undefined
      }
    >
      <output>
        {slow
          ? t`This is taking longer than usual. Some company networks block live connections.`
          : t`The table appears in a moment.`}
      </output>
    </StatusCard>
  )
}

/** Whether a vote waits for the line, and what a banner then says in place of a vote that is kept. */
function useUnsent(): string | null {
  const { t } = useLingui()
  const { view, state } = useRoomContext()
  if (view === null || unsentCard(view, state.ownVote) === null) return null
  return t`Your vote is sent when the connection is back.`
}

export function Reconnecting() {
  const { t } = useLingui()
  const unsent = useUnsent()
  return (
    <Alert tone="warn" title={t`Connection lost`}>
      {unsent ?? t`Your seat and your vote are kept.`}
    </Alert>
  )
}

export function Draining() {
  const { t } = useLingui()
  const unsent = useUnsent()
  return (
    <Alert tone="info" title={t`The server is restarting`}>
      {unsent ?? t`You are back at the table in a moment. Your seat and your vote are kept.`}
    </Alert>
  )
}

/** A vote that waits while the room still reads as live: the loss is not known yet, only that no answer came. */
export function Unsent() {
  const unsent = useUnsent()
  return unsent === null ? null : <Alert tone="warn">{unsent}</Alert>
}

export function ReloadRequired() {
  const { t } = useLingui()
  const env = useAppEnv()
  return (
    <StatusCard
      icon={RefreshCw}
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

export function Kicked() {
  const { t } = useLingui()
  return (
    <StatusCard icon={UserMinus} title={t`You were removed from the room`} action={<Rejoin />}>
      {t`Someone at the table removed you. You can take a seat again.`}
    </StatusCard>
  )
}

export function Gone() {
  const { t } = useLingui()
  return (
    <StatusCard icon={DoorOpen} title={t`You have no seat in this room`} action={<Rejoin />}>
      {t`Your seat was given up while you were away. Take a seat again to join the table.`}
    </StatusCard>
  )
}

export function NoRoom() {
  const { t } = useLingui()
  return (
    <StatusCard
      icon={MapPinned}
      title={t`No room here`}
    >{t`There is no room at this address.`}</StatusCard>
  )
}

export function Locked() {
  const { t } = useLingui()
  return (
    <StatusCard icon={Lock} title={t`This room is locked`}>
      {t`Ask someone at the table for the link.`}
    </StatusCard>
  )
}

export function ChangedHands() {
  const { t } = useLingui()
  return (
    <StatusCard icon={Shuffle} title={t`This address leads to a different room now`}>
      {t`The room you remember is no longer at this address.`}
    </StatusCard>
  )
}
