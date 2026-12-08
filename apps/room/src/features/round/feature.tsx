import { ABSTAIN, BREAK, type Card, type View } from '@fpp/room-core/types'
import { currentRound, ownSeat, roundStatus, seatStatus } from '@fpp/room-core/view'
import { msg } from '@lingui/core/macro'
import { defineFeature, type KeysProps } from '../../shell/feature.ts'
import { tableView } from '../../own-view.ts'
import type { RoomContextValue } from '../../shell/room-context.tsx'
import { RoundBar } from './round-bar.tsx'
import { RoundMissing, RoundMore, RoundPrimary, RoundResult, RoundStrip } from './round-phone.tsx'
import { editTopic } from './topic-editor.ts'
import { useKeyedVote, vote, votingRound } from './use-keyed-vote.ts'

/**
 * Runs with the room's current round where there is one in this state. A command is always listed (the shortcut list
 * shows every key); one that does not apply does nothing.
 */
const inRound =
  (
    state: 'voting' | 'revealed',
    act: (room: RoomContextValue, view: View, round: ReturnType<typeof currentRound>) => void,
  ) =>
  (room: RoomContextValue) => {
    const { view } = room
    if (view === null) return
    const round = currentRound(view)
    if (round.state === state) act(room, view, round)
  }

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const

/** The digits type a card's value (use-keyed-vote.ts); the palette lists them as one entry. */
function VoteKeys({ Key }: KeysProps) {
  const type = useKeyedVote()
  return DIGITS.map((digit) => <Key key={digit} chord={digit} onPress={() => type(digit)} />)
}

/** Q and C vote the two special cards every deck offers. */
const voteSpecial = (card: Card) => (room: RoomContextValue) => {
  const round = votingRound(room)
  if (round !== undefined) vote(room, round.id, card.label)
}

/**
 * A checkbox, a switch and a radio keep only Space for themselves; Enter must not reveal from one either. A text field
 * is not listed: the key already ignores it, and the palette's search field still has the focus when its entry runs.
 */
const onToggle = () =>
  document.activeElement?.matches(
    'input[type="checkbox"], input[type="radio"], [role="checkbox"], [role="switch"], [role="radio"]',
  ) === true

/** The round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility). */
export const feature = defineFeature({
  id: 'round',
  dock: {
    order: 10,
    Dock: RoundBar,
    phone: {
      Strip: RoundStrip,
      Primary: RoundPrimary,
      More: RoundMore,
      People: RoundMissing,
      result: { title: msg`Result`, Result: RoundResult },
    },
  },
  keys: VoteKeys,
  commands: [
    {
      id: 'vote',
      label: msg`Vote a card by its value (type 5, or 1 then 3 for 13)`,
      run: () => {},
    },
    { id: 'abstain', label: msg`Abstain`, chord: 'Q', run: voteSpecial(ABSTAIN) },
    { id: 'break', label: msg`Break`, chord: 'C', run: voteSpecial(BREAK) },
    {
      id: 'reveal',
      label: msg`Reveal cards`,
      chord: 'Enter',
      run: inRound('voting', (room, view, round) => {
        if (
          onToggle() ||
          !roundStatus(tableView(view, room.state.ownVote), round.startedAt).canReveal
        )
          return
        void room.run({ type: 'poker.reveal', payload: { round: round.id } })
      }),
    },
    {
      id: 'cancel',
      label: msg`Cancel the reveal`,
      // The key library leaves Escape to a dialog, a menu or a text field that has the focus.
      chord: 'Escape',
      run: inRound('voting', (room, _view, round) => {
        if (round.countdown !== null)
          void room.run({ type: 'poker.cancelReveal', payload: { round: round.id } })
      }),
    },
    {
      id: 'clear',
      label: msg`Take back my vote`,
      chord: 'X',
      run: inRound('voting', (room, view, round) => {
        const shown = tableView(view, room.state.ownVote)
        const me = ownSeat(shown)
        if (me !== undefined && seatStatus(shown, me).voted)
          void room.run({ type: 'poker.clearVote', payload: { round: round.id } })
      }),
    },
    {
      id: 'reset',
      label: msg`Reset the round`,
      chord: 'R',
      // While voting it throws the votes away; after the reveal it is Vote again, unless the topic is decided.
      run: (room) => {
        const { view } = room
        if (view === null) return
        const round = currentRound(view)
        if (round.state === 'voting')
          void room.run({ type: 'poker.reset', payload: { round: round.id } })
        else if (!view.topics.some((topic) => topic.final?.round === round.id))
          void room.run({ type: 'poker.revote', payload: { round: round.id } })
      },
    },
    {
      id: 'next',
      label: msg`Next topic`,
      chord: 'N',
      run: inRound('revealed', (room, _view, round) => {
        void room.run({ type: 'topic.next', payload: { round: round.id } })
      }),
    },
    {
      id: 'topic',
      label: msg`Edit the topic`,
      chord: 'E',
      run: (room) => editTopic(room.room.send),
    },
  ],
})
