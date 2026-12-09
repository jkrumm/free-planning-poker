import { LIMITS } from '@fpp/room-core/types'
import { currentRound, seatStatus, type Voter } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { cn } from 'basalt-ui/core/cn'
import { Button } from 'basalt-ui/ui/button'
import { Bell } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * Who has not voted, away and reconnecting players named as such, each with a poke any seat may send. The room takes one effect per seat in 2 s, so after one
 * poke every button rests that long. A seat that votes keeps its place and is hidden, so nothing in the list or under it moves.
 */
export function MissingSeats(props: { readonly voters: readonly Voter[] }) {
  const { t } = useLingui()
  const { view, room, state } = useRoomContext()
  const { timers } = useAppEnv().ports
  const [resting, setResting] = useState<{ readonly since: number } | null>(null)
  useEffect(() => {
    if (resting === null) return
    const handle = timers.setTimeout(() => setResting(null), LIMITS.fxIntervalMs)
    return () => timers.clearTimeout(handle)
  }, [resting, timers])
  // The seats this round's list has named: each keeps its box when its card comes in.
  const roundId = view === null ? null : currentRound(view).id
  const [named, setNamed] = useState<{
    readonly round: string | null
    readonly seats: readonly number[]
  }>({
    round: roundId,
    seats: [],
  })
  const kept = named.round === roundId ? named.seats : []
  const standing = props.voters
    .filter((voter) => !voter.voted)
    .map((voter) => voter.seat.index)
    .filter((index) => !kept.includes(index))
  if (named.round !== roundId || standing.length > 0)
    setNamed({ round: roundId, seats: [...kept, ...standing] })
  if (view === null) return null
  const listed = [...kept, ...standing]
  const missing = props.voters.filter((voter) => listed.includes(voter.seat.index))
  return (
    <div data-testid="missing" className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="text-sm text-muted-foreground">{t`Not voted yet`}</p>
      <ul className="contents">
        {missing.map(({ seat, voted }) => {
          const name = seat.name
          const own = seat.index === view.self
          const { absent } = seatStatus(view, seat)
          const label =
            absent === 'away' ? t`away` : absent === 'reconnecting' ? t`reconnecting` : null
          return (
            <li
              key={seat.index}
              data-testid="missing-seat"
              data-seat={seat.index}
              className={cn('flex min-w-0 flex-wrap items-center gap-1', voted && 'invisible')}
            >
              {own ? (
                <span className="text-sm font-medium">{t`You`}</span>
              ) : (
                <Button
                  size="sm"
                  data-testid="poke"
                  aria-label={t`Poke ${name}`}
                  disabled={
                    resting !== null || absent === 'reconnecting' || state.status !== 'live'
                  }
                  focusableWhenDisabled
                  onClick={() => {
                    if (room.sendFx({ type: 'seat.poke', payload: { to: seat.index } }))
                      setResting({ since: timers.now() })
                  }}
                >
                  <Bell aria-hidden className="size-icon" />
                  {name}
                </Button>
              )}
              {label === null ? null : (
                <span className="text-xs text-muted-foreground">{label}</span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
