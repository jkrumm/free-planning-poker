/**
 * What changed while the table was on screen. The table is drawn from the view alone, so a table that appears in the
 * middle of a round shows that round at rest; only a change it has watched is played: a card that landed, the round
 * that turned, a reaction that arrived. The marks are derived from the previous view in state, never from a clock.
 */
import { useState } from 'react'

export type Marks = {
  /** Seats whose card landed while the table watched. */
  readonly dealt: ReadonlySet<number>
  /** The round turned while the table watched: it was revealed, or a fresh one began. */
  readonly turn: 'reveal' | 'fresh' | null
  /** Reactions that arrived while the table watched. */
  readonly thrown: ReadonlySet<string>
  /**
   * The cards of the revealed round the table watched end, while the fresh one stands: they turn face down and go
   * back to their seats instead of vanishing.
   */
  readonly swept: Swept | null
  /** The room decided the revealed round while the table watched: the card lands in the middle. */
  readonly landed: boolean
  /** Seats somebody took while the table watched. */
  readonly seated: ReadonlySet<number>
  /** The ring changed while the table watched, and not its box: the seats glide to their new places. */
  readonly shifted: boolean
}

export type Swept = {
  readonly cards: readonly { readonly seat: number; readonly label: string }[]
  /** The card in the middle, where the room had decided on one. */
  readonly decided: string | null
}

export type Snapshot = {
  readonly round: string
  readonly revealed: boolean
  readonly voted: readonly number[]
  readonly effects: readonly string[]
  /** The cards that lie face up. */
  readonly faces: Swept
  /** Who sits at the table, in the ring's order. */
  readonly ring: readonly number[]
  /** The box the table fills. A seat that moves with it is not somebody's arrival. */
  readonly box: string
}

type Memory = Snapshot & { readonly key: string; readonly marks: Marks }

const NONE: Marks = {
  dealt: new Set(),
  turn: null,
  thrown: new Set(),
  swept: null,
  landed: false,
  seated: new Set(),
  shifted: false,
}

const keyOf = (snapshot: Snapshot) =>
  [
    snapshot.round,
    snapshot.revealed ? 1 : 0,
    snapshot.voted.join(','),
    snapshot.effects.join(','),
    snapshot.faces.decided ?? '',
    snapshot.ring.join(','),
    snapshot.box,
  ].join('|')

function advance(before: Memory, now: Snapshot, key: string): Memory {
  const sameRound = before.round === now.round
  let turn: Marks['turn'] = null
  if (sameRound && now.revealed === before.revealed) turn = before.marks.turn
  else if (sameRound && now.revealed) turn = 'reveal'
  else if (!now.revealed) turn = 'fresh'
  let swept: Swept | null = null
  if (sameRound && now.revealed === before.revealed) swept = before.marks.swept
  else if (!sameRound && !now.revealed && before.revealed) swept = before.faces

  const decided = now.faces.decided
  const landed =
    sameRound &&
    before.revealed &&
    decided !== null &&
    (decided !== before.faces.decided || before.marks.landed)

  const dealt = new Set<number>()
  if (sameRound && !now.revealed && !before.revealed) {
    const had = new Set(before.voted)
    for (const seat of now.voted)
      if (!had.has(seat) || before.marks.dealt.has(seat)) dealt.add(seat)
  }

  const sat = new Set(before.ring)
  const seated = new Set(now.ring.filter((seat) => !sat.has(seat) || before.marks.seated.has(seat)))
  const sameRing = now.ring.join() === before.ring.join()
  const shifted = now.box === before.box && (!sameRing || before.marks.shifted)

  const known = new Set(before.effects)
  const thrown = new Set<string>()
  for (const id of now.effects) if (!known.has(id) || before.marks.thrown.has(id)) thrown.add(id)

  return { ...now, key, marks: { dealt, turn, thrown, swept, landed, seated, shifted } }
}

export function useMarks(now: Snapshot): Marks {
  const key = keyOf(now)
  const [memory, setMemory] = useState<Memory>(() => ({ ...now, key, marks: NONE }))
  if (memory.key === key) return memory.marks
  const next = advance(memory, now, key)
  setMemory(next)
  return next.marks
}
