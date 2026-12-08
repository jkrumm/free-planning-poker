import { currentRound, seatStatus } from '@fpp/room-core/view'
import { LIMITS, type Seat } from '@fpp/room-core/types'
import { msg, plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useControl } from 'basalt-ui'
import { FormField, useLocalControl } from 'basalt-ui/controls'
import { cn } from 'basalt-ui/core/cn'
import { Alert } from 'basalt-ui/ui/alert'
import { Badge } from 'basalt-ui/ui/badge'
import { Button } from 'basalt-ui/ui/button'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Input } from 'basalt-ui/ui/input'
import { Status } from 'basalt-ui/ui/status'
import { Check, LogOut, UserMinus } from 'lucide-react'
import { useState } from 'react'
import { tableView } from '../own-view.ts'
import { useRoomContext } from './room-context.tsx'
import { useRename } from './use-rename.ts'

const PRESENCE = {
  active: msg`here`,
  away: msg`away`,
  reconnecting: msg`reconnecting`,
  gone: msg`left`,
} as const

/** How many players and spectators the room has, as the facts under the title. */
function factsOf(seats: readonly Seat[]): [string, ...string[]] {
  const playerCount = seats.filter((seat) => seat.role === 'player').length
  const spectatorCount = seats.filter((seat) => seat.role === 'spectator').length
  return [
    plural(playerCount, { one: '# player', other: '# players' }),
    ...(spectatorCount === 0
      ? []
      : [plural(spectatorCount, { one: '# spectator', other: '# spectators' })]),
  ]
}

/**
 * Everybody in the room, players first and spectators apart (docs/v9/UX.md, The room): presence, whether a seat has
 * voted (a value only after the reveal, and the own one to its owner), and removing a seat. Below 700 px of room width
 * it is a card in the page; from there it is the rail's People panel (`PeopleList`).
 */
export function PeopleRail() {
  const { t } = useLingui()
  const { view } = useRoomContext()
  if (view === null) return null
  return (
    <Card>
      <CardBand title={t`People`} subtitle={factsOf(view.seats)} />
      <div className="px-2 pb-3">
        <PeopleList />
      </div>
    </Card>
  )
}

/** The seats and the own seat's controls; the rail's People panel draws it under its title, with the facts first. */
export function PeopleList(props: { readonly facts?: boolean }) {
  const { t } = useLingui()
  const { view } = useRoomContext()
  if (view === null) return null
  const players = view.seats.filter((seat) => seat.role === 'player')
  const spectators = view.seats.filter((seat) => seat.role === 'spectator')
  return (
    <div data-testid="seats" className="flex flex-col gap-4">
      {props.facts === true ? (
        <p className="px-2 text-sm text-muted-foreground">{factsOf(view.seats).join(' · ')}</p>
      ) : null}
      <SeatList seats={players} label={t`Players`} />
      {spectators.length === 0 ? null : (
        <div className="flex flex-col gap-1">
          <p className="px-2 text-sm text-muted-foreground">{t`Spectators`}</p>
          <SeatList seats={spectators} label={t`Spectators`} />
        </div>
      )}
      <OwnSeat />
    </div>
  )
}

function SeatList(props: { readonly seats: readonly Seat[]; readonly label: string }) {
  return (
    <ul aria-label={props.label} className="flex flex-col gap-1">
      {props.seats.map((seat) => (
        <SeatRow key={seat.index} seat={seat} />
      ))}
    </ul>
  )
}

function SeatRow(props: { readonly seat: Seat }) {
  const { t, i18n } = useLingui()
  const { view, state, run } = useRoomContext()
  if (view === null) return null
  const { seat } = props
  const round = currentRound(view)
  const mine = seat.index === view.self
  const name = seat.name
  const cast = round.votes.find((vote) => vote.seat === seat.index)
  const card = mine ? (state.ownVote?.card ?? cast?.card?.label) : cast?.card?.label
  const { voted, absent } = seatStatus(tableView(view, state.ownVote), seat)
  const voteState =
    seat.role === 'spectator'
      ? 'spectator'
      : round.state === 'revealed'
        ? 'revealed'
        : voted
          ? 'voted'
          : 'thinking'
  return (
    <li
      data-testid="seat"
      data-seat={seat.index}
      data-role={seat.role}
      data-presence={seat.presence}
      data-state={voteState}
      data-self={mine}
      className={cn('flex items-center gap-2 rounded-ctrl px-2 py-1', absent && 'opacity-60')}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-baseline gap-1">
          <span data-testid="seat-name" className="font-medium break-words">
            {name}
          </span>
          {mine ? <span className="text-muted-foreground">{t`(you)`}</span> : null}
        </div>
        <span data-testid="seat-role" className="sr-only">
          {seat.role === 'spectator' ? t`spectator` : t`player`}
        </span>
        {seat.presence === 'active' ? (
          <span data-testid="seat-presence" className="sr-only">
            {i18n._(PRESENCE[seat.presence])}
          </span>
        ) : (
          <span data-testid="seat-presence" className="flex">
            <Status tone={seat.presence === 'gone' ? 'neutral' : 'warn'}>
              {i18n._(PRESENCE[seat.presence])}
            </Status>
          </span>
        )}
      </div>
      <span data-testid="seat-vote" className="shrink-0">
        {voteState === 'thinking' && seat.presence !== 'active' ? (
          // One status per row: an absent seat shows its presence; "thinking" is read out only.
          <span className="sr-only">{t`thinking`}</span>
        ) : voteState === 'spectator' ? (
          <Badge>{t`watching`}</Badge>
        ) : voteState === 'revealed' ? (
          <Badge>{card ?? t`no vote`}</Badge>
        ) : voteState === 'voted' ? (
          <Badge tone="good" icon={Check}>
            {t`voted`}
          </Badge>
        ) : (
          <Badge>{t`thinking`}</Badge>
        )}
      </span>
      {mine ? (
        // Keeps the badges of every row in one column: the own row has no remove button.
        <span aria-hidden className="size-6 shrink-0" />
      ) : (
        <Button
          shape="icon"
          size="sm"
          variant="ghost"
          aria-label={t`Remove ${name}`}
          data-testid="kick"
          onClick={() => void run({ type: 'seat.kick', payload: { seat: seat.index } })}
        >
          <UserMinus aria-hidden />
        </Button>
      )}
    </li>
  )
}

/** What a person does with their own seat: rename it, swap between player and spectator, leave. */
function OwnSeat() {
  const { t } = useLingui()
  const { self, view, run } = useRoomContext()
  const rename = useRename()
  const nameControl = useLocalControl(self?.name ?? '')
  const [name, setName] = useControl(nameControl)
  // A rename made elsewhere (the settings sheet) replaces what the field holds, so it cannot be sent back.
  const [seatName, setSeatName] = useState(self?.name)
  if (self !== undefined && self.name !== seatName) {
    setSeatName(self.name)
    setName(self.name)
  }
  if (self === undefined || view === null) return null
  const players = view.seats.filter((seat) => seat.role === 'player').length
  // The room's limit of players (docs/v9/ARCHITECTURE.md, Room model): the next one is seated as a spectator.
  const max = LIMITS.players
  const seatedAsSpectator = self.role === 'spectator' && players >= max
  const next = self.role === 'player' ? 'spectator' : 'player'
  return (
    <div className="flex flex-col gap-3 border-t border-border px-2 pt-3">
      {seatedAsSpectator ? (
        <Alert tone="info" title={t`The table is full`}>
          {t`All ${max} player seats are taken, so you watch as a spectator. Become a player when a seat is free.`}
        </Alert>
      ) : null}
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          rename(name)
        }}
      >
        <div className="min-w-40 flex-1">
          <FormField label={t`Your name`} control={nameControl}>
            {(bind) => (
              <Input
                {...bind}
                data-testid="rename-input"
                maxLength={32}
                // oxlint-disable-next-line jsx-a11y/autocomplete-valid -- `nickname` is a WHATWG autofill name the rule's token list lacks
                autoComplete="nickname"
              />
            )}
          </FormField>
        </div>
        <Button type="submit" data-testid="rename">
          {t`Change name`}
        </Button>
      </form>
      <div className="flex flex-wrap gap-2">
        <Button
          data-testid="role-toggle"
          onClick={() =>
            void run({ type: 'seat.setRole', payload: { seat: self.index, role: next } })
          }
        >
          {self.role === 'player' ? t`Become a spectator` : t`Become a player`}
        </Button>
        <Button data-testid="leave" onClick={() => void run({ type: 'seat.leave', payload: {} })}>
          <LogOut aria-hidden />
          {t`Leave the room`}
        </Button>
      </div>
    </div>
  )
}
