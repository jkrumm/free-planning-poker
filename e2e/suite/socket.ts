/**
 * A seat that takes its place over the room's WebSocket with no browser: the protocol's `hello`, `cmd` and `evt`
 * frames as docs/v9/protocol.md names them. A crowd test uses it for the seats whose page it does not need to look at:
 * a context holds about 140 MiB of renderer, so a table of thirty pages is the whole memory figure of the suite
 * (rules/browser.md), while a socket is a few kilobytes. Node's own WebSocket and Promise.withResolvers (Node 22 or newer), because a Playwright worker runs on Node.
 */

export type RevealedVote = { readonly seat: number; readonly card: { readonly label: string } }

export type Presence = { readonly seat: number; readonly presence: string }

export type SocketSeat = {
  readonly name: string
  /** The seat's index, as the room numbered it. */
  readonly index: number
  /** The current round's id, and the active topic's. */
  readonly round: () => string
  readonly topic: () => string
  /** Sends a command and resolves once it is acknowledged; one the rate limit refused is sent again. */
  readonly send: (type: string, payload: unknown) => Promise<void>
  /** Votes `label` in the current round and resolves once the server acknowledges the command. */
  readonly vote: (label: string) => Promise<void>
  /** Resolves with the votes of the revealed round when this seat receives the `poker.revealed` event. */
  readonly revealed: Promise<readonly RevealedVote[]>
  /** Every `seat.presenceChanged` this seat received, in order. */
  readonly presences: readonly Presence[]
  /** Pokes a seat: an effect, which the server does not answer. */
  readonly poke: (to: number) => void
  readonly close: () => void
}

type Frame = {
  readonly frame: string
  readonly id?: string
  readonly reason?: string
  readonly type?: string
  readonly seat?: number
  readonly payload?: {
    readonly votes?: readonly RevealedVote[]
    readonly round?: { readonly id: string }
    readonly topic?: string
    readonly seat?: number
    readonly presence?: string
  }
  readonly view?: {
    readonly activity: { readonly current: string }
    readonly topics: readonly { readonly id: string; readonly state: string }[]
  }
}

/** The room's token bucket refills 5 frames a second: a refused command is sent again after one has. */
const REFILL_MS = 400

const PROTOCOL_VERSION = 1

/**
 * Opens the seat `name` in the room `slug` of the stack at `baseURL`, or with `seatToken` the seat that token holds, and
 * resolves once its `welcome` arrived.
 */
export function joinBySocket(options: {
  readonly baseURL: string
  readonly slug: string
  readonly name: string
  readonly seatToken?: string
}): Promise<SocketSeat> {
  const { baseURL, slug, name, seatToken } = options
  // The upgrade is refused without an Origin the server allows (ALLOWED_ORIGINS), as it is for a page.
  const socket = new WebSocket(`${baseURL.replace(/^http/, 'ws')}/api/ws/${slug}`, {
    headers: { origin: baseURL },
  } as never)
  let round = ''
  let topic = ''
  let counter = 0
  const presences: Presence[] = []
  const waiting = new Map<string, { ok: () => void; fail: (error: Error) => void }>()
  const lost = (message: string) => new Error(`seat "${name}": ${message}`)

  const {
    promise: revealed,
    resolve: reveal,
    reject: revealFailed,
  } = Promise.withResolvers<readonly RevealedVote[]>()
  // A seat that closes before the reveal rejects `revealed`; the test awaits it or has already failed.
  revealed.catch(() => undefined)

  return new Promise((resolveSeat, rejectSeat) => {
    socket.addEventListener('open', () => {
      socket.send(
        JSON.stringify({
          frame: 'hello',
          v: PROTOCOL_VERSION,
          build: 'e2e',
          name,
          avatar: name,
          ...(seatToken === undefined ? {} : { seatToken }),
        }),
      )
    })
    socket.addEventListener('error', () => rejectSeat(lost('the socket failed')))
    socket.addEventListener('close', (event) => {
      const error = lost(`the socket closed with ${event.code}`)
      rejectSeat(error)
      revealFailed(error)
      for (const pending of waiting.values()) pending.fail(error)
    })
    socket.addEventListener('message', (message) => {
      const frame = JSON.parse(String(message.data)) as Frame
      if (frame.frame === 'ping') socket.send(JSON.stringify({ frame: 'pong' }))
      else if (frame.frame === 'welcome' && frame.view !== undefined) {
        round = frame.view.activity.current
        topic = frame.view.topics.find((candidate) => candidate.state === 'active')?.id ?? ''
        const command = (type: string, payload: unknown) =>
          new Promise<void>((ok, fail) => {
            const id = `${name}-${counter++}`
            waiting.set(id, { ok, fail })
            socket.send(JSON.stringify({ frame: 'cmd', id, type, payload }))
          })
        const send = async (type: string, payload: unknown): Promise<void> => {
          try {
            await command(type, payload)
          } catch (error) {
            if (!(error instanceof Error) || !error.message.endsWith('rate_limited')) throw error
            await new Promise((done) => setTimeout(done, REFILL_MS))
            await send(type, payload)
          }
        }
        resolveSeat({
          name,
          index: frame.seat ?? 0,
          round: () => round,
          topic: () => topic,
          send,
          revealed,
          presences,
          close: () => socket.close(),
          poke: (to) =>
            socket.send(JSON.stringify({ frame: 'fx', type: 'seat.poke', payload: { to } })),
          vote: (label) => send('poker.vote', { round, card: label }),
        })
      } else if (frame.frame === 'ack' && frame.id !== undefined) waiting.get(frame.id)?.ok()
      else if (frame.frame === 'nack' && frame.id !== undefined)
        waiting.get(frame.id)?.fail(lost(`the server refused the command: ${frame.reason}`))
      else if (frame.frame === 'evt' && frame.type === 'poker.revealed')
        reveal(frame.payload?.votes ?? [])
      else if (frame.frame === 'evt' && frame.type === 'poker.roundStarted')
        round = frame.payload?.round?.id ?? round
      else if (frame.frame === 'evt' && frame.type === 'topic.activated')
        topic = frame.payload?.topic ?? topic
      else if (frame.frame === 'evt' && frame.type === 'seat.presenceChanged') {
        const { seat, presence } = frame.payload ?? {}
        if (seat !== undefined && presence !== undefined) presences.push({ seat, presence })
      }
    })
  })
}
