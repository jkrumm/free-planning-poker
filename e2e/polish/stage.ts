/**
 * One scenario of the arena (@fpp/table/scenarios) in the real room: seat 0 is a page, every other seat a socket
 * (suite/socket.ts), and the script's actions are sent as the protocol's commands, so the server and the shell do the
 * rest. Nothing waits on the script's pauses; the end state is what is looked at. Two differences from the arena:
 * reactions are not thrown (they are gone in a moment), and the countdown is held at its longest and started anew for
 * every screen, because the server runs it.
 */
import { type Scenario, SCENARIOS } from '@fpp/table/scenarios'
import {
  expect,
  expectRevealed,
  expectSeated,
  expectVoting,
  type Fixtures,
  type RoomOptions,
  type Seat,
  vote,
} from '../suite/room.ts'
import { joinBySocket, type SocketSeat } from '../suite/socket.ts'

export const scenario = (id: string): Scenario => {
  const found = SCENARIOS.find((candidate) => candidate.id === id)
  if (found === undefined) throw new Error(`no scenario ${id}`)
  return found
}

export type Stage = {
  readonly viewer: Seat
  readonly slug: string
  /** The socket seats, by seat index (index 0 is the page and has none). */
  readonly seat: (index: number) => SocketSeat
  /** The seat that runs the room's commands in the viewer's place. */
  readonly operator: SocketSeat
  /** Brings the screen to the state a measurement needs: for the countdown, starts it anew. */
  readonly arm: () => Promise<void>
  readonly disarm: () => Promise<void>
  readonly close: () => void
}

const BASE = process.env['E2E_BASE_URL'] ?? ''
/** The room's longest wait before an automatic reveal, in seconds: a screen is measured inside it. */
const HELD_COUNTDOWN = 10

export async function stage(
  room: Fixtures['room'],
  played: Scenario,
  options: {
    /** Stop before this step of the script (the reveal, for the frame times). */
    readonly until?: number
    readonly contextOptions?: RoomOptions['contextOptions']
  } = {},
): Promise<Stage> {
  const [setup, ...rest] = played.script.steps
  if (setup === undefined) throw new Error('a script has a first step')
  const joins = setup.actions.flatMap((action) => (action.do === 'join' ? [action] : []))
  const { seats, slug } = await room(1, {
    names: [joins[0]!.name],
    ...(options.contextOptions === undefined ? {} : { contextOptions: options.contextOptions }),
  })
  const viewer = seats[0]!
  const crowd: SocketSeat[] = []
  const seat = (index: number): SocketSeat => {
    const found = crowd[index - 1]
    if (found === undefined) throw new Error(`no socket seat ${index}`)
    return found
  }
  const close = () => {
    for (const joined of crowd) joined.close()
  }
  try {
    // One after the other: the index is the order of the joins.
    for (const join of joins.slice(1)) {
      const joined = await joinBySocket({ baseURL: BASE, slug, name: join.name })
      crowd.push(joined)
      if (join.role === 'spectator')
        await joined.send('seat.setRole', { seat: joined.index, role: 'spectator' })
    }
    const operator = seat(1)
    // A room with a name, as the arena's scripts give it: it stands in the bar, where it wraps rather than cuts.
    await operator.send('room.setTitle', { name: played.script.room })
    const steps = rest.slice(0, options.until === undefined ? rest.length : options.until - 1)
    // The vote that starts the countdown is held back, so each screen can start it.
    const held =
      played.phase === 'countdown'
        ? steps
            .flatMap((step) => step.actions)
            .flatMap((action) => (action.do === 'vote' ? [action] : []))
            .at(-1)
        : undefined
    const actions = [setup, ...steps].flatMap((step) => step.actions)
    for (const action of actions) {
      switch (action.do) {
        case 'join':
        case 'react':
          break
        case 'title':
          await operator.send('topic.update', {
            topic: operator.topic(),
            title: action.title,
            url: null,
            ref: null,
          })
          break
        case 'topics':
          await operator.send('topic.add', {
            topics: action.titles.map((title) => ({ title, url: null, ref: null })),
          })
          break
        case 'settings':
          await operator.send('room.setSettings', {
            autoReveal: action.autoReveal,
            revealCountdown: HELD_COUNTDOWN,
          })
          break
        case 'away':
          await seat(action.seat).send('seat.setPresence', { presence: 'away' })
          break
        case 'connection':
          seat(action.seat).close()
          break
        case 'vote':
          if (action === held) break
          if (action.seat === 0) await vote(viewer, action.card)
          else await seat(action.seat).vote(action.card)
          break
        case 'reveal':
          await operator.send('poker.reveal', { round: operator.round() })
          // The acks are the operator's: the page draws later. Its next vote must not land in the round before, so
          // the reveal is waited for too, or a page still in round one passes for the one a revote opens.
          await expectRevealed(viewer.page)
          break
        case 'revote':
          await operator.send('poker.revote', { round: operator.round() })
          await expectVoting(viewer.page)
          break
        case 'settle':
          await operator.send('poker.settle', { round: operator.round(), card: action.card })
          break
        default:
          throw new Error(`the polish suite plays no "${action.do}"`)
      }
    }
    await expectSeated(viewer.page, joins.length)
    // A new room says that its invite link was copied, over the strip for a few seconds, where the browser allowed the
    // copy (WebKit does, headless Chromium does not): the screen is measured without it.
    await expect(viewer.page.getByTestId('room-notice')).toHaveCount(0)
    // Every vote is on the felt before anything is measured. A card still on its way there stretches the felt and its own
    // box, and `settle` can only wait for an animation that has started.
    const sinceRevote = actions.slice(actions.findLastIndex((action) => action.do === 'revote') + 1)
    const voters = new Set(
      sinceRevote.flatMap((action) =>
        action.do === 'vote' && action !== held ? [action.seat] : [],
      ),
    )
    const shows = sinceRevote.some((action) => action.do === 'reveal') ? 'revealed' : 'voted'
    await expect(viewer.page.locator(`[data-testid=table] li[data-status=${shows}]`)).toHaveCount(
      voters.size,
    )
    // The people list's rows from 700 px, the table's seats below: both say who is reconnecting.
    await expect(
      viewer.page.locator(
        '[data-testid=seat][data-presence=reconnecting], [data-testid=phone-felt] li[data-status=reconnecting]',
      ),
    ).toHaveCount(played.people.reconnecting.length)
    const countdown = viewer.page.getByTestId('countdown')
    return {
      viewer,
      slug,
      seat,
      operator,
      arm: async () => {
        if (held === undefined) return
        await seat(held.seat).vote(held.card)
        await expect(countdown).toBeVisible()
      },
      disarm: async () => {
        if (held === undefined) return
        await seat(held.seat).send('poker.clearVote', { round: operator.round() })
        await expect(countdown).toHaveCount(0)
      },
      close,
    }
  } catch (error) {
    close()
    throw error
  }
}
