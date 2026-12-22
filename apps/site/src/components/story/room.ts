/**
 * The room of "What the others receive": two people, one round, and the room's own rules (`@fpp/room-core/rules`). What each pane
 * shows is `project` for that seat, the function the server builds every view with; nothing here decides who may see what.
 */
import { initialState, project, step, type RoomState } from '@fpp/room-core/rules'
import { parseSlug, type RoundView, type SeatIndex } from '@fpp/room-core/types'

export type Pane = Pick<RoundView, 'state' | 'votes'>

/** The seats, in the order they join: the reader, then the other. */
export const YOU = 0
export const OTHER = 1

export type StoryRoom = {
  readonly names: readonly [string, string]
  readonly state: RoomState
  readonly commands: number
}

const START = 1_767_225_600_000

/** Ids as the server's, without its clock and chance: the reader sees none of them. */
const idOf = (nth: number) => `019b76da-0000-7000-8000-${String(nth).padStart(12, '0')}`

function run(room: StoryRoom, input: Parameters<typeof step>[1]): StoryRoom {
  const commands = room.commands + 1
  let made = 0
  const result = step(room.state, input, {
    now: START + commands * 1000,
    newId: () => {
      made += 1
      return idOf(commands * 100 + made)
    },
  })
  if (!result.ok)
    throw new Error(`the room of the page refused ${input.command.type}: ${result.reason}`)
  return { ...room, state: result.state, commands }
}

const seat = (index: number) => index as SeatIndex

/** One command of a seat, for the round that is open. */
function send(
  room: StoryRoom,
  by: number,
  type: 'poker.vote' | 'poker.reveal',
  card?: string,
): StoryRoom {
  const round = room.state.activity.current
  const command =
    type === 'poker.vote'
      ? ({ type, payload: { round, card: card ?? '' } } as const)
      : ({ type, payload: { round } } as const)
  return run(room, { by: seat(by), id: `c${room.commands}`, command })
}

/** Both seated, the other's card already down. */
export function openRoom(names: readonly [string, string], otherCard: string): StoryRoom {
  let made = 0
  const slug = parseSlug('482913')
  if (slug === undefined) throw new Error('the address of the page room is no address')
  let room: StoryRoom = {
    names,
    state: initialState(
      { slug, name: 'Team Alpha' },
      { now: START, newId: () => idOf((made += 1)) },
    ),
    commands: 0,
  }
  for (const name of names)
    room = run(room, {
      by: 'server',
      command: { type: 'seat.join', payload: { name, avatar: name, role: 'player' } },
    })
  return send(room, OTHER, 'poker.vote', otherCard)
}

export const pick = (room: StoryRoom, card: string) => send(room, YOU, 'poker.vote', card)
export const reveal = (room: StoryRoom) => send(room, YOU, 'poker.reveal')

/** The same two people in a new room: an agreed reveal decides the topic, and a decided topic takes no second round. */
export const again = (room: StoryRoom, otherCard: string) => openRoom(room.names, otherCard)

/** The part of a seat's view that holds the round: its state, and the votes in the order of the seats. */
export function paneOf(room: StoryRoom, self: number): Pane {
  const { activity } = project(room.state, seat(self))
  const round = activity.rounds.find((one) => one.id === activity.current)
  if (round === undefined) throw new Error('the page room has no open round')
  return { state: round.state, votes: round.votes.toSorted((a, b) => a.seat - b.seat) }
}

/** The pane as its JSON, a line per field of a vote, so that it fits a phone. */
export function paneLines(
  pane: Pane,
): readonly { readonly text: string; readonly card?: 'hidden' | 'open' }[] {
  return [
    { text: '{' },
    { text: `  "state": ${JSON.stringify(pane.state)},` },
    { text: '  "votes": [' },
    ...pane.votes.flatMap((vote, nth) => [
      { text: `    { "seat": ${vote.seat},` },
      {
        text: `      "card": ${
          vote.card === null
            ? 'null'
            : JSON.stringify(vote.card)
                .replaceAll(/([{,:])/g, '$1 ')
                .replace('}', ' }')
        } }${nth < pane.votes.length - 1 ? ',' : ''}`,
        card: vote.card === null ? ('hidden' as const) : ('open' as const),
      },
    ]),
    { text: '  ]' },
    { text: '}' },
  ]
}
