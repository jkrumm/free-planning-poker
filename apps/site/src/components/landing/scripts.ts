/**
 * The landing page's demo room as scripts for `playScript` (`@fpp/room-core/sim`): plain data with a fixed seed, so
 * the room's own reducer plays them and every build and every visitor sees the same frames. Seat 0 is the viewer, the
 * visitor; the other five are people in a demo. The room's name, its topics and the viewer's name are words of the page
 * (strings.landing.*.ts).
 *
 * One room tells the whole page's story: five people vote on a topic and the cards split (round one), they talk and
 * vote again and agree (round two). The hero lets the visitor play the viewer's card in both rounds; the walkthrough and
 * the closing table show the same room at its steps.
 */
import type { Script, ScriptAction, ScriptStep } from '@fpp/room-core/sim'
import type { LandingWords } from '../../strings.landing.en.ts'

type Demo = LandingWords['demo']

/** The five people at the demo table, seats 1 to 5. */
export const OTHERS = ['Mara', 'Jonas', 'Aiko', 'Luis', 'Ngozi'] as const

/** What the five play face down: a spread in round one, and all on 5 in round two, after the talk. */
export const FIRST_ROUND = ['5', '3', '8', '5', '13'] as const
export const SECOND_ROUND = ['5', '5', '5', '5', '5'] as const

/** The card the viewer plays in round one when a later step needs that round settled. */
const VIEWER_FIRST = '5'

const SEED = 9001

/** Milliseconds between two votes, and before the viewer's card and the reveal: the pace of a real round. */
const VOTE_GAP = 400
const TURN_GAP = 900
const REVEAL_GAP = 800
const TALK_GAP = 6000

const seat = (actions: readonly ScriptAction[], after = 0): ScriptStep => ({ after, actions })

/** The viewer opens the room and names the topic; nobody else is there yet. */
const open = (demo: Demo): ScriptStep =>
  seat([
    { do: 'join', name: demo.you },
    { do: 'title', seat: 0, title: demo.topic },
    { do: 'topics', seat: 0, titles: demo.queue },
  ])

/** The five arrive by the invite link. */
const arrive = (after: number): ScriptStep =>
  seat(
    OTHERS.map((name) => ({ do: 'join', name })),
    after,
  )

const othersVote = (cards: readonly string[]): ScriptStep[] =>
  cards.map((card, nth) => seat([{ do: 'vote', seat: nth + 1, card }], VOTE_GAP))

const viewerVotes = (card: string | undefined): ScriptStep[] =>
  card === undefined ? [] : [seat([{ do: 'vote', seat: 0, card }], TURN_GAP)]

const reveal = seat([{ do: 'reveal', seat: 0 }], REVEAL_GAP)

/** Round one up to the viewer's turn: the five have voted face down. */
const firstRoundSteps = (demo: Demo): ScriptStep[] => [
  open(demo),
  arrive(0),
  ...othersVote(FIRST_ROUND),
]

/**
 * Round one as the hero plays it: the five vote, then the viewer's card (none when the visitor reveals before voting),
 * then the reveal. The frames are [..., the viewer's turn, the viewer's card?, the reveal].
 */
export const firstRound = (demo: Demo, card?: string): Script => ({
  seed: SEED,
  room: demo.room,
  steps: [...firstRoundSteps(demo), ...viewerVotes(card), reveal],
})

/**
 * Round two as the hero plays it: round one ends in a spread with the viewer on 5, the room votes again after the talk,
 * the five agree on 5, then the viewer's card and the reveal. A reveal on which every card agrees decides the topic.
 */
export const secondRound = (demo: Demo, card?: string): Script => ({
  seed: SEED,
  room: demo.room,
  steps: [
    ...firstRoundSteps(demo),
    ...viewerVotes(VIEWER_FIRST),
    reveal,
    seat([{ do: 'revote', seat: 0 }], TALK_GAP),
    ...othersVote(SECOND_ROUND),
    ...viewerVotes(card),
    reveal,
  ],
})

/**
 * The walkthrough's room, step by step: the viewer alone with the invitation, then the table mid-vote (three of six
 * cards down, the viewer's among them), then round one revealed. Frames: [alone, arrived, three votes, rest, reveal].
 */
export const walkScript = (demo: Demo): Script => ({
  seed: SEED,
  room: demo.room,
  steps: [
    open(demo),
    arrive(TALK_GAP),
    seat(
      [
        { do: 'vote', seat: 1, card: FIRST_ROUND[0] },
        { do: 'vote', seat: 0, card: VIEWER_FIRST },
        { do: 'vote', seat: 3, card: FIRST_ROUND[2] },
      ],
      VOTE_GAP * 3,
    ),
    seat(
      [
        { do: 'vote', seat: 2, card: FIRST_ROUND[1] },
        { do: 'vote', seat: 4, card: FIRST_ROUND[3] },
        { do: 'vote', seat: 5, card: FIRST_ROUND[4] },
      ],
      VOTE_GAP * 3,
    ),
    reveal,
  ],
})
