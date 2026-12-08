import type { View } from '@fpp/room-core/types'
import { currentRound, ownSeat, roundStatus, seatStatus } from '@fpp/room-core/view'
import { msg } from '@lingui/core/macro'
import { defineFeature, type FeatureCommand } from '../../shell/feature.ts'
import { tableView } from '../../own-view.ts'
import type { RoomContextValue } from '../../shell/room-context.tsx'
import { RoundBar } from './round-bar.tsx'
import { cardAt } from './round.rules.ts'
import { editTopic } from './topic-editor.ts'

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

/** The keys 1 to 9 and 0 vote the first ten cards of the deck, by their place. */
const voteKeys: readonly FeatureCommand[] = Array.from({ length: 10 }, (_, index) => {
  const position = index + 1
  return {
    id: `vote-${position}`,
    label: msg`Vote card number ${position}`,
    chord: String(position % 10),
    run: inRound('voting', (room, _view, round) => {
      const card = cardAt(round.deck, position)
      if (card === undefined || room.self?.role !== 'player') return
      void room.run({ type: 'poker.vote', payload: { round: round.id, card: card.label } })
    }),
  }
})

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
  dock: { order: 10, Dock: RoundBar },
  commands: [
    ...voteKeys,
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
      chord: 'C',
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
      id: 'revote',
      label: msg`Vote again`,
      chord: 'R',
      run: inRound('revealed', (room, view, round) => {
        if (view.topics.some((topic) => topic.final?.round === round.id)) return
        void room.run({ type: 'poker.revote', payload: { round: round.id } })
      }),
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
