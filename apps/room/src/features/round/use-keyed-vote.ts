import type { ClientPorts } from '@fpp/room-client'
import type { RoundId } from '@fpp/room-core/types'
import { cardForKeys, currentRound, KEY_CHAIN_MS } from '@fpp/room-core/view'
import { type RefObject, useEffect, useRef } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { type RoomContextValue, useRoomContext } from '../../shell/room-context.tsx'

/** The round a key may vote in: the current one while it is voting, and only for a player. */
export function votingRound(room: RoomContextValue) {
  if (room.view === null || room.self?.role !== 'player') return undefined
  const round = currentRound(room.view)
  return round.state === 'voting' ? round : undefined
}

export const vote = (room: RoomContextValue, round: RoundId, card: string) =>
  void room.run({ type: 'poker.vote', payload: { round, card } })

type Timers = ClientPorts['timers']
/** The digits that wait for another one, and the round they were typed in. */
type Typed = { keys: string; round: RoundId; handle: ReturnType<Timers['setTimeout']> }

/** Forgets what waits, its timer included, and says what it was. */
function drop(timers: Timers, typed: RefObject<Typed | null>): Typed | null {
  const waiting = typed.current
  if (waiting !== null) timers.clearTimeout(waiting.handle)
  typed.current = null
  return waiting
}

/**
 * Types a card's value digit by digit (room-core `cardForKeys`): a value no longer one starts with is voted at once,
 * one that could go on once `KEY_CHAIN_MS` pass without another digit. Any other vote drops what still waits, and
 * digits of one round never vote in the next.
 */
export function useKeyedVote(): (digit: string) => void {
  const room = useRoomContext()
  const { timers } = useAppEnv().ports
  const typed = useRef<Typed | null>(null)
  // The timer fires after later renders: it reads the room as it is then.
  const latest = useRef(room)
  useEffect(() => {
    latest.current = room
  })

  const { addGate } = room
  useEffect(
    () =>
      addGate((command) => {
        if (command.type === 'poker.vote' || command.type === 'poker.clearVote') drop(timers, typed)
        return false
      }),
    [addGate, timers],
  )
  useEffect(() => () => void drop(timers, typed), [timers])

  return (digit) => {
    const waiting = drop(timers, typed)
    const round = votingRound(room)
    if (round === undefined) return
    let keys = (waiting?.round === round.id ? waiting.keys : '') + digit
    let named = cardForKeys(round.deck, keys)
    if (named.card === undefined && !named.more) {
      keys = digit
      named = cardForKeys(round.deck, keys)
    }
    const { card, more } = named
    if (!more) {
      if (card !== undefined) vote(room, round.id, card.label)
      return
    }
    const handle = timers.setTimeout(() => {
      typed.current = null
      const now = latest.current
      if (card !== undefined && votingRound(now)?.id === round.id) vote(now, round.id, card.label)
    }, KEY_CHAIN_MS)
    typed.current = { keys, round: round.id, handle }
  }
}
