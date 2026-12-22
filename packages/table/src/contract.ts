/**
 * The table's contract (docs/v9/TABLE-BRIEF.md, The contract): what every table entry is given and what it may
 * report. An entry is one React component and one manifest. It knows no socket, no store and no room client, so the
 * same component runs in the arena, in the room and on the landing page.
 */
import type { ComponentType, ReactNode } from 'react'
import type { Card, SeatIndex, View } from '@fpp/room-core/types'
import type { Outcome, SeatStatus } from '@fpp/room-core/view'

/**
 * Which of the table a host mounts: all of it, the felt, the dock under a thumb, the result, or the result card that
 * stands beside the felt (`TableProps.part`).
 */
export type TablePart = 'all' | 'felt' | 'dock' | 'result' | 'card'

/** The box the host gives the table, in CSS pixels. The entry fills it exactly and scrolls itself if it must. */
export type TableSize = { readonly width: number; readonly height: number }

export type Theme = 'light' | 'dark'

/** The person's preferences. Each is a promise the entry keeps, not a hint. */
export type Preferences = {
  /** No reactions drawn, no confetti, no sound, no haptics. */
  readonly calm: boolean
  /** No movement: the reveal shows its end state at once. */
  readonly reducedMotion: boolean
  /** The entry may play its sounds. */
  readonly sound: boolean
  readonly theme: Theme
  /** A short vibration when the person's own card lands, where the device can. Absent: none. */
  readonly haptics?: boolean
  /**
   * No live announcements: the lines that change as people vote and the reveal comes (the round's progress and its
   * countdown, the outcome) are not read out. The table still draws them. Absent: false.
   */
  readonly quiet?: boolean
}

/**
 * What a table can cause. The host turns an intent into a command for the round the view shows, so an intent names
 * no round. An intent the room refuses (a vote after the reveal) is dropped by the host; the entry need not guard.
 */
export type Intent =
  | { readonly type: 'vote'; readonly card: Card }
  | { readonly type: 'clear' }
  | { readonly type: 'reveal' }
  /** Start the round again while people vote: every card goes back. */
  | { readonly type: 'reset' }
  /** Stop the countdown to an automatic reveal. */
  | { readonly type: 'cancel' }
  /** Decide the revealed round on a card that has a number. */
  | { readonly type: 'settle'; readonly card: Card }
  /** Vote again on the same topic. */
  | { readonly type: 'revote' }
  | { readonly type: 'next' }
  /** Throw an emoji at a seat, or at the table (`null`). */
  | { readonly type: 'react'; readonly emoji: string; readonly to: SeatIndex | null }
  /** Remove another person from the room (the room's command `seat.kick`). */
  | { readonly type: 'kick'; readonly seat: SeatIndex }
  /** Nudge a player who has no card on the table yet; offered only where the host passes `TableProps.pokes`. */
  | { readonly type: 'poke'; readonly seat: SeatIndex }

export type IntentType = Intent['type']

/** Every intent type, in the order the brief lists them. */
export const INTENT_TYPES: readonly IntentType[] = [
  'vote',
  'clear',
  'reveal',
  'reset',
  'cancel',
  'settle',
  'revote',
  'next',
  'react',
  'kick',
  'poke',
]

/**
 * A short-lived effect aimed at a seat: a reaction or a poke. Never part of the view and never stored. The host keeps
 * one in `effects` for a while after it arrives (`at`) and then drops it; an entry may draw it or ignore it, and must
 * tolerate any number of them, one aimed at a seat that has left included.
 */
export type TableEffect = {
  /** Unique within the stream: a key for the element that draws it. */
  readonly id: string
  readonly kind: 'reaction' | 'poke'
  readonly from: SeatIndex
  /** `null`: at the table, not at a seat. */
  readonly to: SeatIndex | null
  readonly emoji: string
  /** When it arrived, as the host stamped it: not on the clock of `now`, so no table compares the two. */
  readonly at: number
}

export type { Outcome, SeatStatus }

/** The words of the result panel beside the table; optional, so a host may leave them out. */
export type ResultMessages = {
  /** The panel's title while nothing is revealed: "Result". */
  readonly title: string
  /** What the panel says while the cards are face down. */
  readonly waiting: string
  /** Column and figure names: "Card", "Votes", "Voted by", "Median", "Average", "Spread", "Agreement". */
  readonly card: string
  readonly votes: string
  readonly names: string
  readonly median: string
  readonly average: string
  readonly spread: string
  readonly agreement: string
  /** Marks on a value: "Suggested", "Lowest", "Highest". */
  readonly suggested: string
  readonly lowest: string
  readonly highest: string
  /** Section names: "Distribution", "Who voted what". */
  readonly distribution: string
  readonly whoVotedWhat: string
  /** "3 to 13". */
  readonly range: (input: { readonly low: string; readonly high: string }) => string
  /** The mark on the card the room decided on: "Decided". */
  readonly decided: string
  /**
   * "Not voted yet": the heading of the second list the card shows before the reveal, the players with no card on the
   * table. Optional: without it the card lists only who has voted.
   */
  readonly missing?: string
  /**
   * "Round before: 1 to 21", or "Round before: 5" where both ends are one card: after a second vote on a topic, what
   * the first ran from and to. Optional: without it the card names no earlier round.
   */
  readonly before?: (input: { readonly low: string; readonly high: string }) => string
  /** The title of the card that lists who watches: "Spectators". */
  readonly spectators: string
  /** The button that widens the result card beside the table, and the one that takes the width back. */
  readonly expand?: string
  readonly collapse?: string
  /**
   * "Mara and Ngozi should talk": who voted lowest and who highest; each side is a list of names, or `those`.
   * Optional: the picked table shows no such line (docs/v9/evidence/table-pick.md), only the arena's entries do.
   */
  readonly talk?: (input: { readonly lowest: string; readonly highest: string }) => string
  /** "the 3 on 2": a side of `talk` that is too many people to name. Optional with `talk`. */
  readonly those?: (input: { readonly count: number; readonly label: string }) => string
  /** "3 of 8 on 5": how many played the most common card. */
  readonly agreementOn: (input: {
    readonly count: number
    readonly total: number
    readonly label: string
  }) => string
  /** "Anna voted lowest, Ben highest"; each side arrives as a list of names in the person's language. */
  readonly extremes: (input: { readonly lowest: string; readonly highest: string }) => string
  /** "4 cards apart": the spread in deck positions. */
  readonly apart: (cards: number) => string
  /** A chart's accessible name: "Votes per card". */
  readonly votesPerCard: string
  /** A trend's accessible name: "Agreement per round". */
  readonly perRound: (figure: string) => string
  /** A figure read out with its value: "Agreement: 38 %". */
  readonly reads: (input: { readonly figure: string; readonly value: string }) => string
}

/**
 * Every word a table may show or announce, from the host's message catalogue (rule strings.md): an entry writes no
 * visible string and no accessible name of its own. Counts and numbers arrive already formatted for the person's
 * language; `locale` is there for what the entry formats itself with `Intl`.
 */
export type TableMessages = {
  readonly locale: string
  /** The label of the table as a whole, e.g. "Planning poker table". */
  readonly table: string
  /** A seat's accessible name: "Anna, voted", "Ben (you), waiting". */
  readonly seat: (input: {
    readonly name: string
    readonly self: boolean
    readonly status: SeatStatus
  }) => string
  /** A seat's status on its own, for a visible badge. */
  readonly status: (status: SeatStatus) => string
  /** A card's spoken name: "5", "Abstain", "Break". */
  readonly card: (card: Card) => string
  /** A face-down card on a seat. */
  readonly cardBack: string
  /** "Not sent yet": the word on the outline of `TableProps.unsent`. Optional: without it the outline stands alone. */
  readonly unsent?: string
  /** The person's hand of cards. */
  readonly hand: string
  /** A card in the hand: "Vote 5", with `selected` when it is the person's vote. */
  readonly voteFor: (input: { readonly card: Card; readonly selected: boolean }) => string
  readonly clear: string
  readonly reveal: string
  /** "Reset": the quiet button under the reveal. Optional: without it a table offers no reset. */
  readonly reset?: string
  readonly cancel: string
  readonly revote: string
  readonly next: string
  /** "Decide on 5": the name of the button that decides the round on a card. */
  readonly settle: (card: Card) => string
  /**
   * "Decide": the label before the cards a round may be decided on, each then a button that shows its card alone.
   * Optional: without it every such button says `settle(card)`.
   */
  readonly decide?: string
  /**
   * "Other…": the button after the offered cards that opens the rest of the deck's numbered cards, each named
   * `settle(card)`. Optional: without it a table offers only the cards the round suggests.
   */
  readonly decideOther?: string
  /** "Results": the dock part's button under the cards to decide on. Optional with `TableProps.onResults`. */
  readonly results?: string
  /**
   * The round's timer: its label ("Voting time") and how it reads with the time, "Voting time 00:42". The time runs
   * from the round's `startedAt` to `now`, and stops at `revealedAt`. Optional: without it a table shows no timer.
   */
  readonly timer?: { readonly label: string; readonly reads: (clock: string) => string }
  /**
   * "Remove Anna": the action that removes another person from the room. Optional: without it a table offers no
   * removal.
   */
  readonly remove?: (name: string) => string
  /** "Poke Anna": the button on the name of a player who has not voted. Optional with `TableProps.pokes`. */
  readonly poke?: (name: string) => string
  /** "Throw 👍 at Anna", or at the table when `name` is `null`. */
  readonly react: (input: { readonly emoji: string; readonly name: string | null }) => string
  /** The reactions a person may throw. */
  readonly reactions: readonly string[]
  /** "7 of 9 voted". */
  readonly progress: (input: { readonly voted: number; readonly players: number }) => string
  /** "Revealing in 3". */
  readonly countdown: (seconds: number) => string
  /** "Consensus" (no value: the stack of cards shows it), "Near consensus", "Split: 2 to 13". */
  readonly outcome: (input: {
    readonly outcome: Outcome
    readonly low: string
    readonly high: string
  }) => string
  readonly median: (value: string) => string
  readonly mostCommon: (value: string) => string
  readonly average: (value: string) => string
  /** "Decided: 5": what the felt says to a reader once the room has decided; a person sees the card over `result.decided`. */
  readonly decided: (label: string) => string
  readonly untitledTopic: string
  /** "Round 3". */
  readonly round: (no: number) => string
  readonly spectators: (count: number) => string
  /** One column of the spread: "3 × 5" (three people played 5). */
  readonly tally: (input: { readonly label: string; readonly count: number }) => string
  /**
   * The words of a result panel (what a table shows beside itself after the reveal). Optional: a host that has none
   * gets the result as plain tallies.
   */
  readonly result?: ResultMessages
}

export type TableProps = {
  /** What this seat sees, from `@fpp/room-core`: seats, topics, the rounds; another seat's card only after the reveal. */
  readonly view: View
  /** The room's clock in milliseconds since the epoch: count a countdown against this, never against `Date.now()`. */
  readonly now: number
  readonly size: TableSize
  readonly preferences: Preferences
  readonly messages: TableMessages
  /** The one way out: every action the person takes on the table. */
  readonly onIntent: (intent: Intent) => void
  /**
   * Content the room puts at the table's centre, such as the invitation while a person sits alone. Draw it if given. A
   * docked table draws no Reveal or Reset beside it: the host's strip still reveals.
   */
  readonly center?: ReactNode
  /**
   * The label of a card the person chose that has not reached the room, while people vote: the view leaves it out, so
   * nobody is counted with it. The hand marks it as chosen; on the felt the person's spot is an outline with
   * `messages.unsent`, in place of a card the room may still hold of an earlier vote. Absent or `null`: none waits.
   */
  readonly unsent?: string | null
  /** Reactions and pokes in flight, oldest first. */
  readonly effects: readonly TableEffect[]
  /**
   * The host draws the round's top strip beside the table (the room's round dock): the topic, the round and the timer.
   * The table then leaves that strip out and gives its room to the felt; it keeps every action in its centre. Absent:
   * the table draws the strip itself.
   */
  readonly docked?: boolean
  /**
   * Draw only a part, so a host can pin the hand while the felt scrolls: it mounts the table twice with one view and
   * one `onIntent`. `felt` is the seats, the pot, the centre and the cards on the felt; `dock` is the reactions, the
   * hand and, once revealed, the cards to decide on or the outcome. Neither draws the result, Vote again or Next topic:
   * the host offers them. The picked table sizes the boxes with `feltFloor` and `dockHeight` of `@fpp/table/layout`.
   * `result` is the result panel and the people who watch, as high as they are, in the width of the box; it draws no
   * seat, no hand and no action, and it makes no sound. `card` is the result card as the whole table draws it beside
   * a wide felt, with the people who watch under it, in the width of the box and as high as it is up to the box's
   * height, where it scrolls; its expand control widens it over what stands at its start. Absent or `all`: the whole table.
   */
  readonly part?: TablePart
  /**
   * The host shows how many have voted itself (a phone's strip), and the felt has no line to spare: the table says the
   * count to a screen reader only. Absent: the count stands in the middle of the felt.
   */
  readonly hostCounts?: boolean
  /**
   * The host's own bar holds the round's steps while people vote, as a phone's dock and menu do: the felt then draws no
   * Reveal, Cancel or Reset, so each stands once.
   */
  readonly hostReveals?: boolean
  /**
   * The felt's Reveal is the primary button in every state, not only once everyone has voted: for a host where revealing
   * is the visitor's next step, as the landing page's demo. Still disabled while no card is down. Absent: false.
   */
  readonly emphasizeReveal?: boolean
  /**
   * The key that votes each card of the hand, by the card's label: draw it as a badge on that card, as decoration (the
   * card's accessible name is unchanged) that moves nothing. A host passes it while the keyboard is in use. Absent: no
   * badge.
   */
  readonly keyHints?: ReadonlyMap<string, string>
  /**
   * The host shows the result in a place of its own and the dock part is the way there: once revealed it offers
   * `messages.results` under the cards to decide on. Absent, or without that word: no such button.
   */
  readonly onResults?: () => void
  /**
   * The host's switch between player and spectator, drawn by the dock part alone: at the end of the reactions' row for
   * a player; for a spectator where the cards would stand, and in that row once the cards to decide on stand there.
   */
  readonly seatSwitch?: ReactNode
  /**
   * The result card's list of who has not voted offers to poke each of them (`messages.poke`, the intent `poke`):
   * `ready`, or `resting` while the host takes none. Absent, or without that word: the list is names alone.
   */
  readonly pokes?: 'ready' | 'resting'
  /**
   * What the topic's round before this one ran from and to, named by the result once this one is revealed
   * (`messages.result.before`). The room's view drops that round with the reveal, so the host keeps it. Absent or
   * `null`: a first round, and nothing is said.
   */
  readonly before?: { readonly low: string; readonly high: string } | null
  /** No sound, tick or confetti before this, on the clock of `now`: the host sets it after its own reconnect. */
  readonly quietUntil?: number
}

/** What an entry says about itself. */
export type Manifest = {
  /** The entry's directory name under `arena/entries`: lowercase letters, digits and dashes. */
  readonly name: string
  /** The direction in one line: "a felt table under a lamp". */
  readonly direction: string
  readonly author: string
  /** Every package the entry imports beyond React, `@fpp/table` and `@fpp/room-core`, as `name@version`. */
  readonly dependencies: readonly string[]
}

/** What `arena/entries/<name>/index.tsx` exports as `entry`. */
export type Entry = {
  readonly manifest: Manifest
  readonly Table: ComponentType<TableProps>
}
